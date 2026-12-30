import { useMutation } from '@apollo/client/react';
import { Anchor, Button, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useForm, schemaResolver } from '@mantine/form';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { resetPasswordSchema, requestPasswordRecoverySchema } from '@inboxt/common';

import { AuthPanel } from '~components/AuthPanel';
import { Form } from '~components/Form';
import { REQUEST_PASSWORD_RECOVERY, RESET_PASSWORD } from '~lib/graphql';
import { AuthViewProps } from '~pages/Auth/Auth';

export const FormForgotPassword = ({ handleChangeAuthMode }: AuthViewProps) => {
	const navigate = useNavigate();
	const location = useLocation();
	const state = location.state as { emailAddress?: string } | undefined;

	const [
		requestPasswordRecovery,
		{ loading: requestPasswordRecoveryLoading, error: requestPasswordRecoveryError },
	] = useMutation(REQUEST_PASSWORD_RECOVERY);

	const [resetPassword, { loading: resetPasswordLoading, error: resetPasswordError }] =
		useMutation(RESET_PASSWORD);

	const [isPasswordReset, setIsPasswordReset] = useState(false);
	const [forgotPasswordStep, setForgotPasswordStep] = useState(0);
	const requestPasswordRecoveryForm = useForm({
		mode: 'uncontrolled',
		initialValues: {
			emailAddress: state?.emailAddress || '',
		},
		validate: schemaResolver(requestPasswordRecoverySchema),
	});

	const resetPasswordForm = useForm({
		mode: 'uncontrolled',
		initialValues: {
			emailAddress: '',
			code: '',
			password: '',
		},
		validate: schemaResolver(resetPasswordSchema),
	});

	const handleBack = async () => {
		if (forgotPasswordStep === 1) {
			setForgotPasswordStep(0);
		} else {
			await handleChangeAuthMode(
				'login',
				requestPasswordRecoveryForm.getValues().emailAddress,
			);
		}
	};

	const handleRequestPasswordRecovery = async (
		values: typeof requestPasswordRecoveryForm.values,
	) => {
		try {
			await requestPasswordRecovery({ variables: { data: values } });
		} catch {
			// The form shows the message, from the mutation's `error`.
			return;
		}

		setForgotPasswordStep(1);
		resetPasswordForm.setFieldValue(
			'emailAddress',
			requestPasswordRecoveryForm.getValues().emailAddress,
		);
	};

	const handleResetPassword = async (values: typeof resetPasswordForm.values) => {
		try {
			await resetPassword({ variables: { data: values } });
		} catch {
			// The form shows the message, from the mutation's `error`.
			return;
		}

		setIsPasswordReset(true);
	};

	useEffect(() => {
		return () => setIsPasswordReset(false);
	}, []);

	if (isPasswordReset) {
		return (
			<AuthPanel>
				<Stack align="center">
					<Title order={2} fz={17}>
						Password updated!
					</Title>
					<Text size="sm" ta="center">
						You can now sign in with your new password
					</Text>

					<Button
						fullWidth
						onClick={() =>
							void navigate({
								to: '/auth',
								search: { mode: 'login' },
								state: {
									emailAddress: resetPasswordForm.getValues().emailAddress,
								},
							})
						}
					>
						Sign in
					</Button>
				</Stack>
			</AuthPanel>
		);
	}

	return (
		<AuthPanel
			backLabel={forgotPasswordStep === 0 ? 'Back to sign in' : 'Back'}
			onBack={() => void handleBack()}
		>
			<Form
				onSubmit={
					forgotPasswordStep === 0
						? requestPasswordRecoveryForm.onSubmit(handleRequestPasswordRecovery)
						: resetPasswordForm.onSubmit(handleResetPassword)
				}
				error={requestPasswordRecoveryError || resetPasswordError}
			>
				{({ error }) => (
					<Stack>
						{forgotPasswordStep === 0 && (
							<>
								<TextInput
									label="Email"
									placeholder="Enter your email address"
									size="sm"
									key={requestPasswordRecoveryForm.key('emailAddress')}
									{...requestPasswordRecoveryForm.getInputProps('emailAddress')}
								/>
							</>
						)}

						{forgotPasswordStep === 1 && (
							<>
								<Text fz="sm">
									You will receive an email with a "reset code." Enter that code
									here, then enter your new password.
								</Text>

								<TextInput
									label="Email"
									placeholder="Enter your email address"
									size="sm"
									key={resetPasswordForm.key('emailAddress')}
									{...resetPasswordForm.getInputProps('emailAddress')}
								/>

								<TextInput
									label="Reset code"
									placeholder="Looks like XXXXX-XXXXX"
									size="sm"
									key={resetPasswordForm.key('code')}
									{...resetPasswordForm.getInputProps('code')}
								/>

								<PasswordInput
									label="New password"
									placeholder="Choose your new password"
									size="sm"
									key={resetPasswordForm.key('password')}
									{...resetPasswordForm.getInputProps('password')}
								/>
							</>
						)}

						{error}

						<Button
							size="sm"
							type="submit"
							fullWidth
							loading={requestPasswordRecoveryLoading || resetPasswordLoading}
						>
							{forgotPasswordStep === 0 ? 'Send code' : 'Reset password'}
						</Button>

						{forgotPasswordStep === 0 && (
							<>
								<Anchor
									component="button"
									type="button"
									fz={13}
									mx="auto"
									onClick={() => {
										setForgotPasswordStep(1);
										resetPasswordForm.setFieldValue(
											'emailAddress',
											requestPasswordRecoveryForm.getValues().emailAddress,
										);
									}}
								>
									Already have a code?
								</Anchor>
							</>
						)}
					</Stack>
				)}
			</Form>
		</AuthPanel>
	);
};
