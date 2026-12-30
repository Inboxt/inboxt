import { Box, UnstyledButton } from '@mantine/core';
import { IconDots, IconHighlight, IconHome, IconMail } from '@tabler/icons-react';
import { useRouter, useSearch } from '@tanstack/react-router';
import { clsx } from 'clsx';

import { Route } from '~routes/_auth._main';

import classes from './MobileBottomNav.module.css';

const PRIMARY_LINKS = [
	{
		id: 'inbox',
		label: 'Inbox',
		icon: IconHome,
		query: 'in:inbox type:article is:unread',
	},
	{
		id: 'newsletters',
		label: 'Newsletters',
		icon: IconMail,
		query: 'in:inbox type:newsletter is:unread',
	},
	{
		id: 'highlights',
		label: 'Highlights',
		icon: IconHighlight,
		query: 'type:highlight',
	},
];

type MobileBottomNavProps = {
	onMore: () => void;
};

export const MobileBottomNav = ({ onMore }: MobileBottomNavProps) => {
	const router = useRouter();
	const searchParams = useSearch({ from: Route.id });

	return (
		<Box component="nav" aria-label="Primary" className={classes.bottomNav}>
			{PRIMARY_LINKS.map((link) => {
				const Icon = link.icon;
				const active = searchParams.q === link.query;

				return (
					<UnstyledButton
						key={link.id}
						aria-label={link.label}
						className={clsx(classes.navButton, active && classes.navButtonActive)}
						onClick={() => void router.navigate({ to: '/', search: { q: link.query } })}
					>
						<Icon size={19} />
					</UnstyledButton>
				);
			})}

			<UnstyledButton
				aria-label="More"
				className={clsx(
					classes.navButton,
					['in:inbox is:read', 'in:archive', 'in:trash'].includes(searchParams.q ?? '') &&
						classes.navButtonActive,
				)}
				onClick={onMore}
			>
				<IconDots size={19} />
			</UnstyledButton>
		</Box>
	);
};
