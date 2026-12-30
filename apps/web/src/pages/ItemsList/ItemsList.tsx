import { useMutation, useQuery } from '@apollo/client/react';
import { Box, Center, Loader, Text, UnstyledButton } from '@mantine/core';
import { IconInbox, IconTrash } from '@tabler/icons-react';
import { useSearch } from '@tanstack/react-router';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ConfirmWithAlert } from '~components/ConfirmWithAlert';
import { toastSuccess } from '~components/Toast';
import { useContentSelection } from '~context/content-selection';
import { useModalFromUrl } from '~hooks/useModalFromUrl.tsx';
import { AppLayout } from '~layouts/AppLayout';
import { ENTRIES, EntrySortField, SortDirection, EMPTY_TRASH } from '~lib/graphql';
import { removeTrashedFromEntriesCache } from '~lib/graphql/cache';
import { modals } from '~modals/modals';
import { Route } from '~routes/_auth._main';

import { ItemRenderer } from './ItemRenderers';
import classes from './ItemsList.module.css';

export const ItemsList = () => {
	const { q, sort } = useSearch({ from: Route.id });
	useModalFromUrl();

	const [field, dir] = (sort ?? 'date_desc').split('_') as [string, string];
	const direction = dir === 'asc' ? SortDirection.Asc : SortDirection.Desc;
	const baseQuery = useMemo(
		() => ({
			q,
			first: 20,
			sort: {
				field:
					field === 'date'
						? EntrySortField.CreatedAt
						: field === 'reading-progress'
							? EntrySortField.ReadingProgress
							: field === 'reading-time'
								? EntrySortField.WordCount
								: (field as EntrySortField),
				direction,
			},
		}),
		[q, field, direction],
	);

	const { data, loading, error, fetchMore, variables } = useQuery(ENTRIES, {
		variables: { query: baseQuery },
		notifyOnNetworkStatusChange: true,
		fetchPolicy: 'cache-and-network',
		// Keeps the pages loaded so far; by default a refetch leaves only the first one.
		refetchWritePolicy: 'merge',
	});

	const [emptyTrash] = useMutation(EMPTY_TRASH, {
		update(cache, { data }) {
			if (data?.emptyTrash?.success) {
				removeTrashedFromEntriesCache(cache);
			}
		},
		refetchQueries: [ENTRIES],
	});

	const items = useMemo(
		() => (data?.entries.edges || []).filter((edge) => !!edge.node),
		[data?.entries.edges],
	);

	const hasNextPage = data?.entries.pageInfo.hasNextPage ?? false;
	// Not `pageInfo.endCursor`: that row may have left the list since.
	const endCursor = items.at(-1)?.cursor;

	const parentRef = useRef<HTMLDivElement | null>(null);
	const count = items.length + (hasNextPage ? 1 : 0);
	const virtualizer = useVirtualizer({
		count,
		getScrollElement: () => parentRef.current,
		estimateSize: () => 110,
		overscan: 5,
		// Remember heights per item: by position, one view's rows would take the previous view's.
		getItemKey: (index) => items[index]?.node.id ?? 'loader',
	});
	const virtualItems = virtualizer.getVirtualItems();

	const [isFetchingMore, setIsFetchingMore] = useState(false);
	const loadMore = useCallback(async () => {
		if (isFetchingMore || !hasNextPage || !endCursor) {
			return;
		}

		setIsFetchingMore(true);
		try {
			await fetchMore({
				variables: {
					query: { ...(variables?.query ?? baseQuery), after: endCursor },
				},
			});
		} finally {
			setIsFetchingMore(false);
		}
	}, [isFetchingMore, hasNextPage, endCursor, fetchMore, variables?.query, baseQuery]);

	useEffect(() => {
		if (virtualItems.length === 0) {
			return;
		}

		const last = virtualItems[virtualItems.length - 1];
		if (last && last.index >= items.length) {
			void loadMore();
		}
	}, [virtualItems, items.length, loadMore]);

	const { setVisibleItems, deselectAll } = useContentSelection();
	const prevItemIdsRef = useRef<string>('');

	useEffect(() => {
		const itemsNode = items.map((i) => i.node);
		const currentItemIds = itemsNode
			.map((item) => item.id)
			.sort()
			.join(',');

		if (currentItemIds !== prevItemIdsRef.current) {
			if (prevItemIdsRef.current) {
				const prevIds = prevItemIdsRef.current.split(',');
				const currentIds = new Set(currentItemIds.split(','));
				const allOldItemsStillPresent = prevIds.every((id) => currentIds.has(id));
				if (!allOldItemsStillPresent) {
					deselectAll();
				}
			}

			setVisibleItems(itemsNode);
			prevItemIdsRef.current = currentItemIds;
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [items]);

	const prevSearchRef = useRef({ q, sort });
	useEffect(() => {
		if (prevSearchRef.current.q !== q || prevSearchRef.current.sort !== sort) {
			virtualizer.scrollToIndex(0);
		}
		prevSearchRef.current = { q, sort };
	}, [q, sort, virtualizer]);

	const handleEmptyTrash = async () => {
		const confirmed = await new Promise<boolean>((resolve) => {
			modals.openConfirmModal({
				title: 'Empty trash',
				centered: true,
				children: (
					<ConfirmWithAlert
						lines={[
							'Are you sure you want to permanently delete all items in the trash?',
							'This action cannot be undone.',
						]}
					/>
				),
				labels: { confirm: 'Delete permanently', cancel: 'Cancel' },
				confirmProps: { color: 'red' },
				onConfirm: () => resolve(true),
				onCancel: () => resolve(false),
			});
		});

		if (!confirmed) {
			return;
		}

		const result = await emptyTrash();
		const count = result.data?.emptyTrash?.count ?? 0;
		toastSuccess({
			title:
				count > 0
					? `${count} item${count === 1 ? '' : 's'} permanently deleted`
					: 'Trash is already empty',
		});
	};

	// Only in the trash itself: a search can also list trashed items, among others.
	const isTrashView = /(^|\s)in:trash(\s|$)/.test(q ?? '');

	return (
		<AppLayout>
			{isTrashView && items.length > 0 && (
				<Box className={classes.trashNotice}>
					<IconTrash size={18} stroke={1.75} />
					<span>Items in Trash are deleted after 30 days.</span>
					<UnstyledButton className={classes.trashButton} onClick={handleEmptyTrash}>
						Empty trash
					</UnstyledButton>
				</Box>
			)}

			{!loading && !error && items.length === 0 && (
				<Center py={64} style={{ flexDirection: 'column', gap: 8 }}>
					<IconInbox size={40} stroke={1.5} color="var(--app-subtle)" />
					<Text c="dimmed" size="sm">
						No items found.
					</Text>
				</Center>
			)}

			{items.length > 0 && (
				<Box
					className={classes.items}
					ref={parentRef}
					style={{ height: '100%', overflowY: 'auto' }}
				>
					<Box pos="relative" h={virtualizer.getTotalSize()}>
						{virtualItems.map((virtualRow) => {
							const index = virtualRow.index;
							const isLoaderRow = index >= items.length;

							return (
								<Box
									key={virtualRow.key}
									pos="absolute"
									top={0}
									left={0}
									w="100%"
									style={{
										transform: `translateY(${virtualRow.start}px)`,
									}}
									ref={virtualizer.measureElement}
									data-index={index}
								>
									{isLoaderRow ? (
										<Center py="md">
											<Loader size="sm" />
										</Center>
									) : (
										<ItemRenderer item={items[index]?.node as any} />
									)}
								</Box>
							);
						})}
					</Box>
				</Box>
			)}
		</AppLayout>
	);
};
