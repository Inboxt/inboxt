import { Button, Card, PasswordInput, Stack, TextInput } from '@mantine/core';
import { useState, useEffect } from 'react';

import { Screen } from '@/components/Screen';
import { setApiToken } from '@/utils/token';
import { getAppUrl, setAppUrl } from '@/utils/url';

interface ApiTokenSetupProps {
	onTokenSaved: () => void;
}

export const ApiTokenSetup = ({ onTokenSaved }: ApiTokenSetupProps) => {
	const [token, setToken] = useState('');
	const [appUrl, setAppUrlState] = useState('');
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		getAppUrl().then((url) => {
			if (url) {
				setAppUrlState(url);
			}
		});
	}, []);

	const handleSave = async () => {
		if (!token.trim()) {
			setError('Please enter a valid API token');
			return;
		}

		if (!appUrl.trim()) {
			setError('Please enter a valid App URL');
			return;
		}

		setSaving(true);
		setError(null);

		try {
			await setAppUrl(appUrl.trim());
			await setApiToken(token.trim());
			onTokenSaved();
		} catch (err: any) {
			setError(err?.message ?? 'Failed to save settings');
		} finally {
			setSaving(false);
		}
	};

	return (
		<Screen
			title="Connect your instance"
			subtitle="Add your app URL and an API token to start saving from your browser"
		>
			<Card p={20}>
				<Stack gap={14}>
					<TextInput
						label="App URL"
						placeholder="https://your-inboxt-instance.com"
						description="The address of your Inboxt instance"
						value={appUrl}
						onChange={(e) => setAppUrlState(e.currentTarget.value)}
					/>

					<PasswordInput
						label="API token"
						placeholder="Paste your API token here"
						value={token}
						onChange={(e) => setToken(e.currentTarget.value)}
						error={error}
					/>

					<Button onClick={handleSave} loading={saving} fullWidth>
						Save settings
					</Button>
				</Stack>
			</Card>
		</Screen>
	);
};
