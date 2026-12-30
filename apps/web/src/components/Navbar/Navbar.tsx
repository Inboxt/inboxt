import { useQuery } from '@apollo/client/react';
import { Box, Button, Menu, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
	IconArchive,
	IconCircleCheck,
	IconChevronDown,
	IconHighlight,
	IconHome,
	IconMail,
	IconTrash,
} from '@tabler/icons-react';
import { useRouter, useSearch } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { cloneElement } from 'react';

import { AppName } from '~components/AppName';
import { useContentSelection } from '~context/content-selection';
import { useScreenQuery } from '~hooks/useScreenQuery';
import { LABELS, NAV_COUNTS, SAVED_QUERIES } from '~lib/graphql';
import { modals } from '~modals/modals';
import { Route } from '~routes/_auth._main';

import { FiltersMenu } from '../FiltersMenu';
import { menuClasses, menuClassNames } from '../menuStyles';
import { MobileBottomNav } from '../MobileBottomNav';
import { MoreSheet } from '../MoreSheet';
import { UserMenu } from '../UserMenu';

import classes from './Navbar.module.css';

const NAV_LINKS = [
	{
		id: 'inbox',
		label: 'Inbox',
		icon: <IconHome size={21} />,
		query: 'in:inbox type:article is:unread',
	},
	{
		id: 'newsletters',
		label: 'Newsletters',
		icon: <IconMail size={21} />,
		query: 'in:inbox type:newsletter is:unread',
	},
	{
		id: 'read',
		label: 'Read',
		icon: <IconCircleCheck size={21} />,
		query: 'in:inbox is:read',
	},
	{
		id: 'highlights',
		label: 'Highlights',
		icon: <IconHighlight size={21} />,
		query: 'type:highlight',
	},
	{
		id: 'archive',
		label: 'Archive',
		icon: <IconArchive size={21} />,
		query: 'in:archive',
	},
	{
		id: 'trash',
		label: 'Trash',
		icon: <IconTrash size={21} />,
		query: 'in:trash',
	},
];

const PRIMARY_IDS = ['inbox', 'newsletters'];
const PRIMARY_LINKS = NAV_LINKS.filter((link) => PRIMARY_IDS.includes(link.id));
const MORE_LINKS = NAV_LINKS.filter((link) => !PRIMARY_IDS.includes(link.id));

// The phone bottom bar already has Inbox, Newsletters and Highlights.
const SHEET_LINKS = NAV_LINKS.filter((link) => ['read', 'archive', 'trash'].includes(link.id));

export const Navbar = () => {
	// Only the phone sheet uses this.
	const [opened, { open, close }] = useDisclosure(false);
	const { selectedItems } = useContentSelection();

	const { data: labelsData } = useQuery(LABELS, {
		fetchPolicy: 'cache-and-network',
		notifyOnNetworkStatusChange: true,
	});

	const { data: queriesData } = useQuery(SAVED_QUERIES, {
		fetchPolicy: 'cache-and-network',
		notifyOnNetworkStatusChange: true,
	});

	const isAboveMdScreen = useScreenQuery('md', 'above');
	const searchParams = useSearch({ from: Route.id });
	const router = useRouter();

	const { data: navCountsData } = useQuery(NAV_COUNTS, {
		variables: {
			inboxQuery: { q: 'in:inbox type:article is:unread', first: 0 },
			newslettersQuery: { q: 'in:inbox type:newsletter is:unread', first: 0 },
			highlightsQuery: { q: 'type:highlight', first: 0 },
		},
		fetchPolicy: 'cache-and-network',
	});

	const navCountById: Record<string, number | undefined> = {
		inbox: navCountsData?.inbox.totalCount,
		newsletters: navCountsData?.newsletters.totalCount,
		highlights: navCountsData?.highlights.totalCount,
	};

	const activeMoreLink = MORE_LINKS.find((link) => link.query === searchParams.q);

	if (isAboveMdScreen) {
		return (
			<Box component="header" className={classes.topbar}>
				<Box mr={14}>
					<AppName />
				</Box>

				{PRIMARY_LINKS.map((link) => (
					<UnstyledButton
						key={link.id}
						onClick={() => void router.navigate({ to: '/', search: { q: link.query } })}
						className={clsx(
							classes.topNavLink,
							searchParams.q === link.query && classes.topNavLinkActive,
						)}
					>
						<span className={classes.navInner}>
							<span className={classes.navText} data-label={link.label}>
								{link.label}
							</span>
							{Boolean(navCountById[link.id]) && (
								<span className={classes.topNavLinkCount}>
									{navCountById[link.id]}
								</span>
							)}
						</span>
					</UnstyledButton>
				))}

				<Menu width={200} position="bottom-start" offset={6} classNames={menuClassNames}>
					<Menu.Target>
						<UnstyledButton
							className={clsx(
								classes.topNavLink,
								activeMoreLink && classes.topNavLinkActive,
							)}
						>
							<span className={classes.navInner}>
								<span
									className={classes.navText}
									data-label={activeMoreLink?.label ?? 'More'}
								>
									{activeMoreLink?.label ?? 'More'}
								</span>
							</span>
							<IconChevronDown size={13} />
						</UnstyledButton>
					</Menu.Target>

					<Menu.Dropdown>
						{MORE_LINKS.map((link) => (
							<Menu.Item
								key={link.id}
								onClick={() =>
									void router.navigate({ to: '/', search: { q: link.query } })
								}
								leftSection={cloneElement(link.icon, {
									size: 14,
									stroke: 1.75,
									color: 'var(--app-muted)',
								})}
								rightSection={
									navCountById[link.id] ? (
										<span className={menuClasses.count}>
											{navCountById[link.id]}
										</span>
									) : null
								}
							>
								{link.label}
							</Menu.Item>
						))}
					</Menu.Dropdown>
				</Menu>

				<Box style={{ flex: 1 }} />

				<FiltersMenu labels={labelsData?.labels} queries={queriesData?.savedQueries} />

				<Button className={classes.addButton} onClick={modals.openAddContentModal}>
					+ Add link
				</Button>

				<UserMenu />
			</Box>
		);
	}

	return (
		<>
			<MoreSheet
				opened={opened}
				onClose={close}
				links={SHEET_LINKS.map((link) => ({
					...link,
					icon: cloneElement(link.icon, { size: 18, stroke: 1.75 }),
				}))}
				labels={labelsData?.labels}
				queries={queriesData?.savedQueries}
			/>

			{selectedItems.length === 0 && <MobileBottomNav onMore={open} />}
		</>
	);
};
