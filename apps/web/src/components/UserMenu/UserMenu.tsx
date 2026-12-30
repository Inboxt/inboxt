import { useMutation, useQuery } from '@apollo/client/react';
import { ActionIcon, Avatar } from '@mantine/core';
import {
	IconBrandGithub,
	IconCloudUpload,
	IconHelp,
	IconKey,
	IconLogout,
	IconMail,
	IconSearch,
	IconSettings,
	IconChartBar,
	IconTags,
} from '@tabler/icons-react';
import { useNavigate } from '@tanstack/react-router';

import { ACTIVE_USER, SIGN_OUT } from '~lib/graphql';
import { client } from '~lib/graphql/client.ts';
import { modals } from '~modals/modals';

import { MenuDrawer } from '../MenuDrawer';

import classes from './UserMenu.module.css';

export const UserMenu = () => {
	const navigate = useNavigate();
	const { data } = useQuery(ACTIVE_USER);
	const [signOut] = useMutation(SIGN_OUT, {
		refetchQueries: [ACTIVE_USER],
	});

	const handleSignOut = async () => {
		await signOut();
		await client.clearStore();

		return navigate({ to: '/', replace: true });
	};

	const USER_MENU_ITEMS = [
		{
			label: 'Profile',
			icon: <IconSettings />,
			action: modals.openProfileModal,
		},
		{
			label: 'Stats',
			icon: <IconChartBar />,
			action: modals.openStatsModal,
		},
		{
			label: 'Emails',
			icon: <IconMail />,
			action: modals.openEmailsModal,
		},
		{
			label: 'Labels',
			dividerBefore: true,
			icon: <IconTags />,
			action: modals.openLabelsModal,
		},
		{
			label: 'Saved queries',
			icon: <IconSearch />,
			action: modals.openSavedQueriesModal,
		},
		{
			label: 'Import',
			icon: <IconCloudUpload />,
			action: modals.openImportModal,
		},
		{
			label: 'API tokens',
			icon: <IconKey />,
			action: modals.openApiTokensModal,
		},
		{
			label: 'Help & docs',
			dividerBefore: true,
			icon: <IconHelp />,
			action: () =>
				void window.open('https://docs.inboxt.app', '_blank', 'noopener,noreferrer'),
		},
		{
			label: 'Source code',
			icon: <IconBrandGithub />,
			action: () =>
				void window.open(
					'https://github.com/Inboxt/inboxt',
					'_blank',
					'noopener,noreferrer',
				),
		},
		{
			label: 'Log out',
			dividerBefore: true,
			icon: <IconLogout />,
			action: () => void handleSignOut(),
		},
	];

	return (
		<MenuDrawer items={USER_MENU_ITEMS} label="Quick actions">
			<ActionIcon variant="transparent" size={36} radius={10} aria-label="Account menu">
				<Avatar
					name={data?.me?.username || 'User'}
					radius={10}
					size={36}
					classNames={{ placeholder: classes.avatar }}
				/>
			</ActionIcon>
		</MenuDrawer>
	);
};
