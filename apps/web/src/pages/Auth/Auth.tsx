import { Box, Button, Stack, Text, Title } from '@mantine/core';
import { useNavigate, useLocation, useSearch } from '@tanstack/react-router';
import { ReactNode } from 'react';

import { AppName } from '~components/AppName';
import { AuthPanel } from '~components/AuthPanel';
import { FooterLinks } from '~components/FooterLinks';
import { FormCreateAccount } from '~forms/FormCreateAccount';
import { FormForgotPassword } from '~forms/FormForgotPassword';
import { FormLogin } from '~forms/FormLogin';
import { AuthMode, Route } from '~routes/auth.route';

import classes from './Auth.module.css';

export type AuthViewProps = {
	handleChangeAuthMode: (mode: AuthMode, emailAddress?: string) => Promise<void>;
};

export const Auth = () => {
	const { mode } = useSearch({ from: Route.fullPath });
	const navigate = useNavigate({ from: Route.fullPath });
	const location = useLocation();
	const state = location.state as { emailAddress?: string } | undefined;

	const handleChangeAuthMode = async (mode: AuthMode, emailAddress?: string) => {
		await navigate({
			search: { mode },
			state: { emailAddress: emailAddress || state?.emailAddress },
		});
	};

	let title = '';
	let description: ReactNode = (
		<>
			Save it now. Read it later.
			<br />
			Your inbox for the internet.
		</>
	);
	switch (mode) {
		case 'login':
			title = 'Sign in';
			description = 'Enter your email and password';
			break;

		case 'signup':
			title = 'Create account';
			description = 'Start saving and reading your favorite content today';
			break;

		case 'forgot-password':
			title = 'Forgot password';
			description = "We'll email you a reset code so you can set a new password";
			break;
	}

	return (
		<Box className={classes.screen}>
			<Box component="main" className={classes.column}>
				<Box className={classes.brand}>
					<AppName />
				</Box>

				{title && (
					<Title order={1} className={classes.title}>
						{title}
					</Title>
				)}
				<Text className={classes.subtitle}>{description}</Text>

				{!mode && (
					<AuthPanel>
						<Stack gap="sm">
							<Button size="sm" onClick={() => handleChangeAuthMode('signup')}>
								Create account
							</Button>
							<Button
								size="sm"
								variant="default"
								onClick={() => handleChangeAuthMode('login')}
							>
								Sign in
							</Button>
						</Stack>
					</AuthPanel>
				)}
				{mode === 'signup' && (
					<FormCreateAccount handleChangeAuthMode={handleChangeAuthMode} />
				)}
				{mode === 'login' && <FormLogin handleChangeAuthMode={handleChangeAuthMode} />}
				{mode === 'forgot-password' && (
					<FormForgotPassword handleChangeAuthMode={handleChangeAuthMode} />
				)}
			</Box>

			<FooterLinks separator="" position="center" />
		</Box>
	);
};
