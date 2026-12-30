import { useMutation } from '@apollo/client/react';
import { Anchor, Button, Group, Input, PasswordInput, Stack, TextInput } from '@mantine/core';
import { useForm, schemaResolver } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useId } from 'react';

import { signInSchema } from '@inboxt/common';

import { AuthPanel } from '~components/AuthPanel';
import { Form } from '~components/Form';
import { SIGN_IN } from '~lib/graphql';
import { AuthViewProps } from '~pages/Auth/Auth';
import { Route } from '~routes/auth.route';

export const FormLogin = ({ handleChangeAuthMode }: AuthViewProps) => {
	const [showPassword, { toggle }] = useDisclosure(false);
	const passwordId = useId();
	const [signIn, { loading, error }] = useMutation(SIGN_IN);
	const location = useLocation();
	const state = location.state as { emailAddress?: string } | undefined;
	const navigate = useNavigate({ from: Route.id });

	const form = useForm({
		mode: 'uncontrolled',
		initialValues: {
			emailAddress: state?.emailAddress || '',
			password: '',
		},
		validate: schemaResolver(signInSchema),
	});

	const handleSubmit = async (values: typeof form.values) => {
		try {
			await signIn({
				variables: {
					data: values,
				},
			});
		} catch {
			// The form shows the message, from the mutation's `error`.
			return;
		}

		await navigate({ to: '/' });
	};

	return (
		<AuthPanel
			onBack={() => void handleChangeAuthMode(undefined, form.getValues().emailAddress)}
		>
			<Form onSubmit={form.onSubmit(handleSubmit)} error={error} setErrors={form.setErrors}>
				{({ error }) => (
					<Stack>
						<TextInput
							label="Email"
							placeholder="Email address"
							size="sm"
							key={form.key('emailAddress')}
							{...form.getInputProps('emailAddress')}
						/>
						<Stack gap={4}>
							<Group justify="space-between">
								<Input.Label htmlFor={passwordId} size="sm">
									Password
								</Input.Label>
								<Anchor
									component="button"
									type="button"
									fz={13}
									onClick={() =>
										void handleChangeAuthMode(
											'forgot-password',
											form.getValues().emailAddress,
										)
									}
								>
									Forgot password?
								</Anchor>
							</Group>
							<PasswordInput
								id={passwordId}
								placeholder="Password"
								visible={showPassword}
								onVisibilityChange={toggle}
								visibilityToggleButtonProps={{
									'aria-label': showPassword ? 'Hide password' : 'Show password',
								}}
								key={form.key('password')}
								{...form.getInputProps('password')}
								size="sm"
							/>
						</Stack>

						{error}

						<Button size="sm" type="submit" fullWidth loading={loading}>
							Sign in
						</Button>
					</Stack>
				)}
			</Form>
		</AuthPanel>
	);
};
