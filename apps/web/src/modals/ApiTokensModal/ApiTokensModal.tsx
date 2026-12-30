import { useMutation, useQuery } from '@apollo/client/react';
import { Button, Skeleton, Stack, Text, ActionIcon, ScrollArea } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useEffect } from 'react';

import { ConfirmWithAlert } from '~components/ConfirmWithAlert';
import { SettingsGroup, SettingsRow } from '~components/SettingsGroup';
import { toastSuccess } from '~components/Toast';
import { API_TOKENS, DELETE_API_TOKEN } from '~lib/graphql';
import { modals } from '~modals/modals';

export const ApiTokensModal = ({ id }: ContextModalProps) => {
	const { data, loading, refetch } = useQuery(API_TOKENS, {
		fetchPolicy: 'cache-and-network',
	});

	const [deleteApiToken, { loading: deleting }] = useMutation(DELETE_API_TOKEN);

	const tokens = data?.apiTokens || [];

	useEffect(() => {
		modals.update(id, {
			title: `API tokens (${tokens.length})`,
		});
	}, [tokens.length, id]);

	const openCreateModal = () => {
		modals.openCreateApiTokenModal({
			onCreated: () => {
				void refetch();
			},
		});
	};

	const openDeleteConfirmModal = (tokenId: string) => {
		modals.openConfirmModal({
			centered: true,
			title: 'Delete this API token?',
			size: 640,
			children: (
				<ConfirmWithAlert
					lines={[
						'Any applications or scripts using this token will stop working immediately.',
						'This action cannot be undone.',
					]}
				/>
			),
			labels: {
				confirm: 'Delete API token',
				cancel: 'Cancel',
			},
			confirmProps: { color: 'red' },
			onConfirm: () => handleDelete(tokenId),
		});
	};

	const handleDelete = async (tokenId: string) => {
		await deleteApiToken({
			variables: {
				data: {
					id: tokenId,
				},
			},
		});

		toastSuccess({
			title: 'API token deleted. Access via this token has been immediately revoked.',
		});

		await refetch();
	};

	return (
		<Stack gap="xl" flex={1} h="100%" mih={0} style={{ overflow: 'hidden' }}>
			<Text size="sm" c="dimmed" style={{ flexShrink: 0 }}>
				Tokens connect plugins, extensions and scripts to your account. Treat them like your
				password: anyone with a token can access your account.
			</Text>

			{loading && !data ? (
				<Skeleton height={60} />
			) : tokens.length === 0 ? (
				<Text size="sm" c="dimmed">
					You haven't created any API tokens yet.
				</Text>
			) : (
				<ScrollArea.Autosize
					flex={1}
					mih={0}
					mah={{ base: '100%', sm: '50vh' }}
					type="auto"
					offsetScrollbars="present"
					scrollbars="y"
				>
					<SettingsGroup>
						{tokens.map((token) => {
							const createdAt = dayjs(token.createdAt);
							const lastUsedAt = token.lastUsedAt ? dayjs(token.lastUsedAt) : null;

							const expiresAt = token.expiresAt ? dayjs(token.expiresAt) : null;
							const isExpired = expiresAt ? expiresAt.isBefore(dayjs()) : false;

							return (
								<SettingsRow
									key={token.id}
									title={token.name}
									description={
										<>
											Created {createdAt.format('MMM D, YYYY')}
											{lastUsedAt &&
												` · Last used ${lastUsedAt.format('MMM D, YYYY')}`}
											{expiresAt && (
												<Text
													span
													inherit
													c={isExpired ? 'red' : undefined}
												>
													{` · ${isExpired ? 'Expired' : 'Expires'} ${expiresAt.format('MMM D, YYYY')}`}
												</Text>
											)}
										</>
									}
									action={
										<ActionIcon
											variant="subtle"
											color="red"
											onClick={() => openDeleteConfirmModal(token.id)}
											aria-label="Delete token"
											loading={deleting}
										>
											<IconTrash size={16} />
										</ActionIcon>
									}
								/>
							);
						})}
					</SettingsGroup>
				</ScrollArea.Autosize>
			)}

			<Button
				variant="default"
				leftSection={<IconPlus size={16} />}
				onClick={openCreateModal}
				style={{ flexShrink: 0 }}
			>
				New API token
			</Button>
		</Stack>
	);
};
