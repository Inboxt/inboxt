import { useQuery } from '@apollo/client/react';
import { ActionIcon, Box, Flex, Group, Stack, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { IconList, IconPhoto, IconPlus, IconSearch, IconX } from '@tabler/icons-react';
import { useSearch, useRouter } from '@tanstack/react-router';
import { useState } from 'react';

import { AppName } from '~components/AppName';
import { AppSearch } from '~components/AppSearch';
import { useContentSelection } from '~context/content-selection';
import { useScreenQuery } from '~hooks/useScreenQuery';
import { ENTRIES } from '~lib/graphql';
import { modals } from '~modals/modals';
import { RouteSearchParams, Route } from '~routes/_auth._main';

import { ItemsOptions } from '../ItemsOptions';
import { ReaderCheckbox } from '../ReaderCheckbox';
import { SortMenu } from '../SortMenu';
import { UserMenu } from '../UserMenu';

import classes from './Header.module.css';

const SECTION_TITLES: Record<string, string> = {
	'in:inbox type:article is:unread': 'Inbox',
	'in:inbox type:newsletter is:unread': 'Newsletters',
	'in:inbox is:read': 'Read',
	'type:highlight': 'Highlights',
	'in:archive': 'Archive',
	'in:trash': 'Trash',
};

export const Header = () => {
	const isBelowMdScreen = useScreenQuery('md', 'below');
	const { toggleSelectAll, isAllSelected, isPartiallySelected, selectedItems, deselectAll } =
		useContentSelection();

	const router = useRouter();
	const searchParams = useSearch({ from: Route.id });

	const { data: countData } = useQuery(ENTRIES, {
		variables: { query: { q: searchParams.q, first: 0 } },
		fetchPolicy: 'cache-and-network',
	});
	const totalCount = countData?.entries.totalCount;

	const sectionTitle = SECTION_TITLES[searchParams.q ?? ''];
	const countLabel = [
		isBelowMdScreen ? sectionTitle : undefined,
		typeof totalCount === 'number' ? `${totalCount} item${totalCount === 1 ? '' : 's'}` : null,
	]
		.filter(Boolean)
		.join(' · ');
	const [searchOpened, setSearchOpened] = useState(false);
	const showSearch = !isBelowMdScreen || searchOpened || !sectionTitle;

	const [display, setDisplay] = useLocalStorage({
		key: 'display',
		defaultValue: 'list',
		serialize: (value) => value || '',
	});

	const [sort, setSort] = useLocalStorage<RouteSearchParams['sort']>({
		key: 'sort',
		defaultValue: 'date_desc',
		getInitialValueInEffect: false,
		serialize: (value) => value || '',
	});

	const handleSortChange = (val: NonNullable<RouteSearchParams['sort']>) => {
		setSort(val);
		void router.navigate({
			to: '/',
			search: {
				...searchParams,
				sort: val,
			},
			replace: true,
		});
	};

	if (selectedItems.length > 0 && isBelowMdScreen) {
		return (
			<>
				<Stack className={classes.headerContainer}>
					<Group gap={8} wrap="nowrap" mih={36}>
						<Box className={classes.mobileTitle}>{selectedItems.length} selected</Box>

						<ActionIcon
							ml="auto"
							size={36}
							variant="subtle"
							color="text"
							onClick={deselectAll}
							aria-label="Clear selection"
						>
							<IconX size={20} />
						</ActionIcon>
					</Group>

					<Group gap={12} mih={36}>
						<ReaderCheckbox
							label="Select all"
							styles={{ label: { paddingInlineStart: 8 } }}
							onChange={toggleSelectAll}
							checked={isAllSelected}
							indeterminate={isPartiallySelected}
							size="header"
						/>
					</Group>
				</Stack>

				<Box className={classes.selectionPill}>
					<ItemsOptions
						mode={
							selectedItems.every((item) => item.__typename === 'Highlight')
								? 'highlights'
								: selectedItems.length > 1
									? 'bulk'
									: 'single'
						}
						items={selectedItems}
					/>
				</Box>
			</>
		);
	}

	return (
		<Stack className={classes.headerContainer}>
			{isBelowMdScreen && (
				<Group gap={8} wrap="nowrap">
					<AppName />

					<ActionIcon
						ml="auto"
						size={36}
						variant="subtle"
						color="text"
						aria-label="Search"
						aria-expanded={showSearch}
						onClick={() => setSearchOpened((opened) => !opened)}
					>
						<IconSearch size={18} />
					</ActionIcon>

					<ActionIcon
						size={36}
						radius={10}
						mr={4}
						aria-label="Add link"
						onClick={modals.openAddContentModal}
					>
						<IconPlus size={18} />
					</ActionIcon>

					<UserMenu />
				</Group>
			)}

			{showSearch && (
				<Flex gap="xs" align="center">
					<AppSearch />
				</Flex>
			)}

			<Group gap={isBelowMdScreen ? 8 : 12} align="center" mih={36} wrap="nowrap">
				<ReaderCheckbox
					onChange={toggleSelectAll}
					checked={isAllSelected}
					indeterminate={isPartiallySelected}
					size="header"
					aria-label="Select all"
				/>

				{selectedItems.length > 0 ? (
					<>
						<Text className={classes.count}>{selectedItems.length} selected</Text>

						<Group gap={6} ml="auto">
							<ItemsOptions
								mode={
									selectedItems.every((item) => item.__typename === 'Highlight')
										? 'highlights'
										: selectedItems.length > 1
											? 'bulk'
											: 'single'
								}
								items={selectedItems}
							/>
						</Group>
					</>
				) : (
					<>
						{Boolean(countLabel) && (
							<Text className={classes.count} truncate miw={0}>
								{countLabel}
							</Text>
						)}

						<SortMenu value={sort ?? 'date_desc'} onChange={handleSortChange} />

						<Tooltip label={display === 'list' ? 'Show images' : 'Show list'}>
							<UnstyledButton
								className={classes.displayButton}
								aria-label={display === 'list' ? 'Show images' : 'Show list'}
								onClick={() => setDisplay(display === 'list' ? 'gallery' : 'list')}
							>
								{display === 'list' ? (
									<IconPhoto size={16} />
								) : (
									<IconList size={16} />
								)}
							</UnstyledButton>
						</Tooltip>
					</>
				)}
			</Group>
		</Stack>
	);
};
