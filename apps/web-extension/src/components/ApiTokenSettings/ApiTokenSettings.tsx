import {
	Alert,
	Anchor,
	Button,
	Card,
	Group,
	Loader,
	PasswordInput,
	Stack,
	Text,
	TextInput,
} from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { useState, useEffect } from 'react';

import { Screen } from '@/components/Screen';
import { graphqlFetch } from '@/utils/graphql';
import { getApiToken, setApiToken } from '@/utils/token';
import { getAppUrl, setAppUrl } from '@/utils/url';

const ME_QUERY = `
  query Me {
    me {
      id
    }
  }
`;

type TokenStatus = 'loading' | 'valid' | 'invalid' | 'missing';

export const ApiTokenSettings = () => {
	const [tokenStatus, setTokenStatus] = useState<TokenStatus>('loading');
	const [isEditing, setIsEditing] = useState(false);
	const [newToken, setNewToken] = useState('');
	const [newAppUrl, setNewAppUrl] = useState('');
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);

	const validateToken = async () => {
		setTokenStatus('loading');
		try {
			const token = await getApiToken();

			if (!token) {
				setTokenStatus('missing');
				return;
			}

			await graphqlFetch<{ me: { id: string } }>(ME_QUERY);
			setTokenStatus('valid');
		} catch (_err) {
			setTokenStatus('invalid');
		}
	};

	useEffect(() => {
		void validateToken();
		getAppUrl().then((url) => {
			if (url) {
				setNewAppUrl(url);
			}
		});
	}, []);

	const handleSave = async () => {
		if (isEditing && !newToken.trim()) {
			setError('Please enter a valid API token');
			return;
		}

		if (!newAppUrl.trim()) {
			setError('Please enter a valid App URL');
			return;
		}

		setSaving(true);
		setError(null);
		setSuccess(false);

		try {
			await setAppUrl(newAppUrl.trim());
			if (isEditing) {
				await setApiToken(newToken.trim());
			}
			await validateToken();
			setIsEditing(false);
			setNewToken('');
			setSuccess(true);
			setTimeout(() => setSuccess(false), 3000);
		} catch (err: any) {
			setError(err?.message ?? 'Failed to save settings');
		} finally {
			setSaving(false);
		}
	};

	const getStatusText = () => {
		switch (tokenStatus) {
			case 'loading':
				return 'Validating...';
			case 'valid':
				return '✓ Connected';
			case 'invalid':
				return '✗ Token not accepted';
			case 'missing':
				return 'No token configured';
		}
	};

	const getStatusColor = () => {
		switch (tokenStatus) {
			case 'valid':
				return 'var(--app-accent-text)';
			case 'invalid':
				return 'red';
			default:
				return 'dimmed';
		}
	};

	return (
		<Screen title="Extension settings" subtitle="How this browser connects to your Inboxt">
			<Stack gap="sm">
				{success && (
					<Alert color="green" icon={<IconCheck size={16} />}>
						Settings updated
					</Alert>
				)}

				<Card p={20}>
					<Stack gap={14}>
						<TextInput
							label="App URL"
							placeholder="https://your-inboxt-instance.com"
							description="The address of your Inboxt instance"
							value={newAppUrl}
							onChange={(e) => setNewAppUrl(e.currentTarget.value)}
						/>

						{!isEditing && (
							<Button onClick={handleSave} loading={saving} variant="default">
								Save app URL
							</Button>
						)}
					</Stack>
				</Card>

				<Card p={20}>
					<Stack gap={14}>
						<Group justify="space-between" align="center">
							<Stack gap={2}>
								<Text size="sm" fw={600}>
									API token
								</Text>
								<Group gap="xs">
									{tokenStatus === 'loading' && <Loader size="xs" />}
									<Text size="xs" c={getStatusColor()}>
										{getStatusText()}
									</Text>
								</Group>
							</Stack>

							{!isEditing && tokenStatus !== 'loading' && (
								<Button
									variant="default"
									onClick={() => {
										setIsEditing(true);
										setError(null);
									}}
								>
									{tokenStatus === 'missing' ? 'Add token' : 'Update token'}
								</Button>
							)}
						</Group>

						{isEditing && (
							<>
								<PasswordInput
									label="New API token"
									placeholder="Paste your new API token here"
									value={newToken}
									onChange={(e) => setNewToken(e.currentTarget.value)}
									error={error}
								/>

								<Group justify="space-between">
									<Button
										variant="default"
										onClick={() => {
											setIsEditing(false);
											setNewToken('');
											setError(null);
										}}
									>
										Cancel
									</Button>
									<Button onClick={handleSave} loading={saving}>
										Save token
									</Button>
								</Group>
							</>
						)}
					</Stack>
				</Card>

				<Anchor
					component="button"
					type="button"
					fz={13}
					mx="auto"
					mt="xxs"
					onClick={async () => {
						const currentAppUrl = await getAppUrl();
						if (!currentAppUrl) {
							setError('App URL is not configured');
							return;
						}
						let webUrl = currentAppUrl;

						// If the URL contains /api, remove it and everything after it to get the root web URL
						if (webUrl.includes('/api')) {
							webUrl = webUrl.split('/api')[0];
						}

						browser.tabs.create({
							url: `${webUrl}?modal=api-tokens`,
						});
						window.close();
					}}
				>
					Manage API tokens in the web app ↗
				</Anchor>
			</Stack>
		</Screen>
	);
};
