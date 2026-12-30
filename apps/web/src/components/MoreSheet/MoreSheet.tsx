import { useQuery } from '@apollo/client/react';
import { Divider, Drawer, UnstyledButton } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useRouter, useSearch } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { ReactNode } from 'react';

import { LABEL_DOT_RING } from '@inboxt/ui';

import { LABEL_COUNTS } from '~lib/graphql';
import { modals } from '~modals/modals';
import { Route } from '~routes/_auth._main';
import { formatLabelForQuery } from '~utils/formatLabelForQuery.ts';

import { SavedQueryCount } from '../FiltersMenu';
import { menuClasses, sheetClassNames } from '../menuStyles';

type MoreSheetProps = {
	opened: boolean;
	onClose: () => void;
	links: { id: string; label: string; icon: ReactNode; query: string }[];
	labels?: { id: string; name: string; color: string }[] | null;
	queries?: { id: string; name: string; query: string }[] | null;
};

export const MoreSheet = ({ opened, onClose, links, labels, queries }: MoreSheetProps) => {
	const router = useRouter();
	const { q: currentQuery } = useSearch({ from: Route.id });
	const { data } = useQuery(LABEL_COUNTS, { skip: !opened, fetchPolicy: 'cache-and-network' });
	const countById = new Map(data?.labels?.map((label) => [label.id, label.itemCount]));

	const item = (
		key: string,
		label: string,
		icon: ReactNode,
		query: string,
		count?: ReactNode,
	) => (
		<UnstyledButton
			key={key}
			className={clsx(
				menuClasses.sheetItem,
				currentQuery === query && menuClasses.sheetItemActive,
			)}
			onClick={() => {
				onClose();
				void router.navigate({ to: '/', search: { q: query } });
			}}
		>
			{icon}
			<span className={menuClasses.sheetItemLabel}>{label}</span>
			{count}
		</UnstyledButton>
	);

	const action = (label: string, onClick: () => void) => (
		<UnstyledButton
			className={clsx(menuClasses.sheetItem, menuClasses.muted)}
			onClick={() => {
				onClose();
				onClick();
			}}
		>
			{label}
		</UnstyledButton>
	);

	const divider = <Divider my={6} mx={4} color="var(--app-border)" />;

	return (
		<Drawer
			opened={opened}
			onClose={onClose}
			position="bottom"
			size="auto"
			title="Browse"
			classNames={sheetClassNames}
			styles={{ content: { maxHeight: '80dvh' } }}
		>
			{links.map((link) => item(link.id, link.label, link.icon, link.query))}

			{queries?.length ? (
				<>
					{divider}
					<div className={menuClasses.label}>Saved queries</div>
					{queries.map((query) =>
						item(
							query.id,
							query.name,
							<IconSearch size={18} stroke={1.75} />,
							query.query,
							<SavedQueryCount query={query.query} />,
						),
					)}
				</>
			) : null}

			{labels?.length ? (
				<>
					{divider}
					<div className={menuClasses.label}>Labels</div>
					{labels.map((label) =>
						item(
							label.id,
							label.name,
							<span
								style={{
									width: 10,
									height: 10,
									margin: '0 4px',
									borderRadius: '50%',
									flex: 'none',
									backgroundColor: label.color,
									boxShadow: LABEL_DOT_RING,
								}}
							/>,
							`in:inbox ${formatLabelForQuery(label.name)}`,
							<span className={menuClasses.count}>{countById.get(label.id)}</span>,
						),
					)}
				</>
			) : null}

			{divider}
			{action('+ New label', modals.openCreateLabelModal)}
			{action('Manage labels →', modals.openLabelsModal)}
			{action('Manage saved queries →', modals.openSavedQueriesModal)}
		</Drawer>
	);
};
