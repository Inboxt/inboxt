import { useQuery } from '@apollo/client/react';
import { Menu, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconChevronDown, IconSearch } from '@tabler/icons-react';
import { useRouter } from '@tanstack/react-router';

import { LABEL_DOT_RING } from '@inboxt/ui';

import { ENTRIES, LABEL_COUNTS } from '~lib/graphql';
import { modals } from '~modals/modals';
import { formatLabelForQuery } from '~utils/formatLabelForQuery.ts';

import { menuClasses, menuClassNames } from '../menuStyles';
import classes from '../Navbar/Navbar.module.css';

type FiltersMenuProps = {
	labels?: { id: string; name: string; color: string }[] | null;
	queries?: { id: string; name: string; query: string }[] | null;
};

export const SavedQueryCount = ({ query }: { query: string }) => {
	const { data } = useQuery(ENTRIES, {
		variables: { query: { q: query, first: 0 } },
		fetchPolicy: 'cache-and-network',
	});

	return <span className={menuClasses.count}>{data?.entries.totalCount}</span>;
};

export const FiltersMenu = ({ labels, queries }: FiltersMenuProps) => {
	const router = useRouter();
	const [opened, { toggle, close }] = useDisclosure(false);
	// Counts are only fetched once the menu is actually open.
	const { data } = useQuery(LABEL_COUNTS, { skip: !opened, fetchPolicy: 'cache-and-network' });
	const countById = new Map(data?.labels?.map((label) => [label.id, label.itemCount]));

	const search = (q: string) => void router.navigate({ to: '/', search: { q } });

	return (
		<Menu
			opened={opened}
			onChange={(value) => (value ? toggle() : close())}
			width={250}
			position="bottom-end"
			offset={6}
			classNames={menuClassNames}
		>
			<Menu.Target>
				<UnstyledButton className={classes.filterButton}>
					{labels?.length ? (
						<span className={classes.filterDots}>
							{labels.slice(0, 3).map((label) => (
								<span
									key={label.id}
									className={classes.filterDot}
									style={{
										backgroundColor: label.color,
										boxShadow: LABEL_DOT_RING,
									}}
								/>
							))}
						</span>
					) : null}
					Browse
					<IconChevronDown size={13} color="var(--app-muted)" />
				</UnstyledButton>
			</Menu.Target>

			<Menu.Dropdown>
				<div className={classes.filterScroll}>
					{queries?.length ? (
						<>
							<Menu.Label>Saved queries</Menu.Label>

							{queries.map((query) => (
								<Menu.Item
									key={query.id}
									onClick={() => search(query.query)}
									leftSection={<IconSearch size={13} color="var(--app-muted)" />}
									rightSection={<SavedQueryCount query={query.query} />}
								>
									{query.name}
								</Menu.Item>
							))}

							<Menu.Divider />
						</>
					) : null}

					{labels?.length ? (
						<>
							<Menu.Label>Labels</Menu.Label>

							{labels.map((label) => (
								<Menu.Item
									key={label.id}
									onClick={() =>
										search(`in:inbox ${formatLabelForQuery(label.name)}`)
									}
									leftSection={
										<span
											className={classes.dropdownDot}
											style={{
												backgroundColor: label.color,
												boxShadow: LABEL_DOT_RING,
											}}
										/>
									}
									rightSection={
										<span className={menuClasses.count}>
											{countById.get(label.id)}
										</span>
									}
								>
									{label.name}
								</Menu.Item>
							))}
						</>
					) : null}
				</div>

				<Menu.Divider />

				<Menu.Item
					className={menuClasses.muted}
					onClick={modals.openCreateLabelModal}
					leftSection="+"
				>
					New label
				</Menu.Item>

				<Menu.Item className={menuClasses.muted} onClick={modals.openLabelsModal}>
					Manage labels →
				</Menu.Item>

				<Menu.Item className={menuClasses.muted} onClick={modals.openSavedQueriesModal}>
					Manage saved queries →
				</Menu.Item>
			</Menu.Dropdown>
		</Menu>
	);
};
