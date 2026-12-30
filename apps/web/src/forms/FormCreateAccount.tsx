import { useMutation } from '@apollo/client/react';
import { Button, PasswordInput, Stack, TextInput } from '@mantine/core';
import { useForm, schemaResolver } from '@mantine/form';
import { useLocation, useNavigate } from '@tanstack/react-router';

import { createAccountSchema } from '@inboxt/common';

import { AuthPanel } from '~components/AuthPanel';
import { Form } from '~components/Form';
import { CREATE_ACCOUNT } from '~lib/graphql';
import { AuthViewProps } from '~pages/Auth/Auth';

export const FormCreateAccount = ({ handleChangeAuthMode }: AuthViewProps) => {
	const navigate = useNavigate();
	const location = useLocation();
	const state = location.state as { emailAddress?: string } | undefined;
	const [createAccount, { loading: loadingCreateAccount, error }] = useMutation(CREATE_ACCOUNT);

	const form = useForm({
		mode: 'uncontrolled',
		initialValues: {
			emailAddress: state?.emailAddress || '',
			username: '',
			password: '',
		},
		validate: schemaResolver(createAccountSchema),
	});

	const handleSubmit = async (values: typeof form.values) => {
		try {
			await createAccount({ variables: { data: values } });
		} catch {
			// The form shows the message, from the mutation's `error`.
			return;
		}

		return navigate({ to: '/' });
	};

	return (
		<AuthPanel
			onBack={() => void handleChangeAuthMode(undefined, form.getValues().emailAddress)}
		>
			<Form onSubmit={form.onSubmit(handleSubmit)} error={error}>
				{({ error }) => (
					<Stack>
						<TextInput
							label="Email"
							placeholder="Enter your email address"
							size="sm"
							key={form.key('emailAddress')}
							{...form.getInputProps('emailAddress')}
						/>

						<TextInput
							label="Username"
							placeholder="Type your desired username"
							size="sm"
							key={form.key('username')}
							{...form.getInputProps('username')}
						/>

						<PasswordInput
							label="Password"
							placeholder="Choose your password"
							size="sm"
							key={form.key('password')}
							{...form.getInputProps('password')}
						/>

						{error}

						<Button size="sm" type="submit" fullWidth loading={loadingCreateAccount}>
							Create account
						</Button>
					</Stack>
				)}
			</Form>
		</AuthPanel>
	);
};
