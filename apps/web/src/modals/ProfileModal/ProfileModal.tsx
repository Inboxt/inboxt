import { useMutation, useQuery } from '@apollo/client/react';
import {
	Alert,
	Box,
	Button,
	SimpleGrid,
	Skeleton,
	Stack,
	TextInput,
	Text,
	useMantineColorScheme,
} from '@mantine/core';
import { useForm, schemaResolver } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { IconBell } from '@tabler/icons-react';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { useEffect } from 'react';

import { updateAccountSchema } from '@inboxt/common';

dayjs.extend(duration);

import { ButtonContainer } from '~components/ButtonContainer';
import { Form } from '~components/Form';
import { SettingsGroup, SettingsRow } from '~components/SettingsGroup';
import { ThemePicker } from '~components/ThemePicker';
import { toastSuccess } from '~components/Toast';
import { usePwaInstall } from '~hooks/usePwaInstall';
import { ACTIVE_USER, ExportType, UPDATE_ACCOUNT } from '~lib/graphql';
import { runtimeConfig } from '~lib/runtime-config.ts';
import { modals } from '~modals/modals';
import { router } from '~router/index.tsx';

export const ProfileModal = ({ id, context }: ContextModalProps) => {
	const { setColorScheme, colorScheme } = useMantineColorScheme();

	const { isInstalled, install } = usePwaInstall();

	const { data, loading } = useQuery(ACTIVE_USER, { fetchPolicy: 'cache-and-network' });

	const [updateProfile, { loading: updateProfileLoading, error: updateProfileError }] =
		useMutation(UPDATE_ACCOUNT);

	const form = useForm({
		mode: 'uncontrolled',
		initialValues: {
			username: '',
			emailAddress: '',
		},
		validate: schemaResolver(updateAccountSchema),
	});

	useEffect(() => {
		if (data?.me) {
			form.initialize({
				username: data.me.username,
				emailAddress: data.me.emailAddress,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data?.me]);

	const handleUpdateProfile = async (values: typeof form.values) => {
		await updateProfile({
			variables: {
				data: {
					username: values.username,
					emailAddress: values.emailAddress,
				},
			},
			refetchQueries: [{ query: ACTIVE_USER }],
		});

		if (form.isDirty('emailAddress')) {
			return router.invalidate();
		}

		if (form.isDirty()) {
			toastSuccess({
				title: 'Your profile was successfully updated.',
			});
		}

		context.closeModal(id);
	};

	const labelsUsed = data?.me?.labelsCount ?? 0;
	const inboundEmailAddressesUsed = data?.me?.inboundEmailAddressesCount ?? 0;

	return (
		<Form onSubmit={form.onSubmit(handleUpdateProfile)} error={updateProfileError}>
			{({ error }) => (
				<Stack gap="lg">
					<div>
						<Skeleton visible={loading}>
							<SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
								<TextInput
									label="Name"
									key={form.key('username')}
									{...form.getInputProps('username')}
								/>
								<TextInput
									label="Email"
									key={form.key('emailAddress')}
									{...form.getInputProps('emailAddress')}
								/>
							</SimpleGrid>

							{data?.me?.pendingEmailAddress && (
								<Alert color="yellow" icon={<IconBell />} mt="sm">
									Verification email sent to <b>{data.me.pendingEmailAddress}</b>.
									Your email will be updated once verified.
								</Alert>
							)}
						</Skeleton>

						{error && <Box mt="sm">{error}</Box>}
					</div>

					<div>
						<Text size="xs" fw={600} c="dimmed" mb={6}>
							Appearance
						</Text>
						<ThemePicker value={colorScheme} onChange={setColorScheme} />
					</div>

					<SettingsGroup title="Library">
						<SettingsRow
							title="Labels"
							description={`${labelsUsed} labels used`}
							onClick={modals.openLabelsModal}
						/>
						<SettingsRow
							title="Email addresses"
							description={`${inboundEmailAddressesUsed} used · receive newsletters in Inboxt`}
							onClick={modals.openEmailsModal}
						/>
						<SettingsRow
							title="Reading statistics"
							description="Your reading activity and habits"
							onClick={modals.openStatsModal}
						/>
					</SettingsGroup>

					<SettingsGroup title="Apps">
						<SettingsRow
							title="Browser extension"
							description="Save pages with one click from your toolbar"
							href="https://docs.inboxt.app/installation#browser-extensions"
						/>
						{!isInstalled && (
							<SettingsRow
								title="Install app"
								description="Add Inboxt to your home screen or desktop"
								onClick={() => void install()}
							/>
						)}
					</SettingsGroup>

					<SettingsGroup title="Export your data">
						<SettingsRow
							title="Full account"
							description="Once every 24 hours, sent by email"
							onClick={() =>
								modals.openExportDataModal({
									title: 'Export full account data',
									type: ExportType.All,
								})
							}
						/>
						<SettingsRow
							title="Highlights only"
							description="Unlimited, downloads in your browser; large files may be emailed"
							onClick={() =>
								modals.openExportDataModal({
									title: 'Export highlights',
									type: ExportType.Highlights,
								})
							}
						/>
					</SettingsGroup>

					{import.meta.env.PROD &&
						(runtimeConfig.webErrorsDsn || runtimeConfig.apiErrorsDsnConfigured) && (
							<SettingsGroup title="Diagnostics">
								{runtimeConfig.webErrorsDsn && (
									<SettingsRow
										title="Test web error"
										description="Check that Sentry error reporting works"
										onClick={() => {
											toastSuccess({
												title: 'Test Web error triggered.',
												description: 'Check your Sentry dashboard.',
											});

											throw new Error(
												'This is a test frontend error for Sentry',
											);
										}}
									/>
								)}

								{runtimeConfig.apiErrorsDsnConfigured && (
									<SettingsRow
										title="Test API error"
										description="Check that Sentry error reporting works"
										onClick={async () => {
											try {
												await fetch('/api/test-error');
											} catch (_err) {
												// Error is expected as it throws on server
											}

											toastSuccess({
												title: 'Test API error triggered.',
												description: 'Check your Sentry dashboard.',
											});
										}}
									/>
								)}
							</SettingsGroup>
						)}

					<SettingsGroup>
						<SettingsRow
							danger
							title="Delete account"
							description="Permanently removes your account and data"
							onClick={modals.openDeleteAccountModal}
						/>
					</SettingsGroup>

					<ButtonContainer>
						<Button
							variant="default"
							onClick={() => context.closeModal(id)}
							loading={updateProfileLoading}
						>
							Cancel
						</Button>

						<Button type="submit" loading={updateProfileLoading}>
							Save
						</Button>
					</ButtonContainer>
				</Stack>
			)}
		</Form>
	);
};
