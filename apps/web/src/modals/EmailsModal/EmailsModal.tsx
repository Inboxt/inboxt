import { useMutation, useQuery } from '@apollo/client/react';
import {
	Alert,
	Button,
	Skeleton,
	Stack,
	Text,
	Tooltip,
	ActionIcon,
	CopyButton,
	ScrollArea,
	Box,
} from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';
import { IconAlertTriangleFilled, IconCheck, IconCopy, IconPlus } from '@tabler/icons-react';
import { useEffect } from 'react';

import { SettingsGroup, SettingsRow } from '~components/SettingsGroup';
import { CREATE_INBOUND_EMAIL_ADDRESS, INBOUND_EMAIL_ADDRESSES } from '~lib/graphql';
import { runtimeConfig } from '~lib/runtime-config';
import { modals } from '~modals/modals';
import { parseError } from '~utils/parse-error';

import { EmailCard } from './EmailCard';

export const EmailsModal = ({ id }: ContextModalProps) => {
	const { data, loading } = useQuery(INBOUND_EMAIL_ADDRESSES, {
		fetchPolicy: 'cache-and-network',
	});

	const emails = data?.inboundEmailAddresses || [];
	const webhookUrl = `${runtimeConfig.appUrl}/inbox/items/mail-webhook`;

	useEffect(() => {
		modals.update(id, {
			title: `Email addresses (${emails.length})`,
		});
	}, [emails.length, id]);

	const [createInboundEmailAddress, { loading: creating, error }] = useMutation(
		CREATE_INBOUND_EMAIL_ADDRESS,
	);

	const handleCreate = async () => {
		await createInboundEmailAddress({ refetchQueries: [INBOUND_EMAIL_ADDRESSES] });
	};

	return (
		<Stack gap="xl" flex={1} h="100%" mih={0} style={{ overflow: 'hidden' }}>
			<Text size="sm" c="dimmed" style={{ flexShrink: 0 }}>
				Send newsletters and other messages to these addresses and they will be saved to
				your library. Attachments such as PDFs aren’t supported yet.
			</Text>

			{loading && !data ? (
				<Skeleton height={120} />
			) : (
				<ScrollArea.Autosize
					flex={1}
					mih={0}
					mah={{ base: '100%', sm: '50vh' }}
					type="auto"
					offsetScrollbars="present"
					scrollbars="y"
				>
					{webhookUrl && (
						<Box mb="lg">
							<SettingsGroup title="Webhook">
								<SettingsRow
									title={
										<Text
											ff="monospace"
											fz={13}
											style={{ wordBreak: 'break-all' }}
										>
											{webhookUrl}
										</Text>
									}
									description="Use this URL in your email provider's settings to forward emails to the app."
									action={
										<CopyButton value={webhookUrl} timeout={2000}>
											{({ copied, copy }) => (
												<Tooltip label={copied ? 'Copied' : 'Copy URL'}>
													<ActionIcon
														color={copied ? 'teal' : undefined}
														variant="subtle"
														onClick={copy}
														aria-label="Copy webhook URL"
													>
														{copied ? (
															<IconCheck size={18} />
														) : (
															<IconCopy size={18} />
														)}
													</ActionIcon>
												</Tooltip>
											)}
										</CopyButton>
									}
								/>
							</SettingsGroup>
						</Box>
					)}

					{emails.length === 0 && !loading && (
						<Text size="sm" c="dimmed">
							You haven't created any email addresses yet.
						</Text>
					)}

					<Stack gap="md">
						{emails.map((email) => (
							<EmailCard email={email} key={email.id} />
						))}
					</Stack>
				</ScrollArea.Autosize>
			)}

			{error && (
				<Alert
					icon={<IconAlertTriangleFilled />}
					color="red"
					variant="light"
					p="xs"
					style={{ whiteSpace: 'pre-line', flexShrink: 0 }}
				>
					{parseError(error)?.message}
				</Alert>
			)}

			<Button
				variant="default"
				leftSection={<IconPlus size={16} />}
				onClick={handleCreate}
				loading={creating}
				style={{ flexShrink: 0 }}
			>
				New email address
			</Button>
		</Stack>
	);
};
