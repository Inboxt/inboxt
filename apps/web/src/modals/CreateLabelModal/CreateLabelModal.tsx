import { useMutation } from '@apollo/client/react';
import { Stack, TextInput, Button, Text, Box } from '@mantine/core';
import { useForm, schemaResolver } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';

import { createLabelSchema } from '@inboxt/common';
import { labelColors } from '@inboxt/ui';

import { ButtonContainer } from '~components/ButtonContainer';
import { ColorSwatches } from '~components/ColorSwatches';
import { Form } from '~components/Form';
import { CREATE_LABEL } from '~lib/graphql';
import { getRandomArrayItem } from '~utils/getRandomArrayItem';

export const CreateLabelModal = ({ id, context }: ContextModalProps) => {
	const [createLabel, { loading, error }] = useMutation(CREATE_LABEL, {
		refetchQueries: ['labels', 'entries'],
		awaitRefetchQueries: true,
	});

	const form = useForm({
		mode: 'controlled',
		initialValues: { name: '', color: getRandomArrayItem(labelColors) as string },
		validate: schemaResolver(createLabelSchema),
	});

	const handleCreateLabel = async (values: typeof form.values) => {
		await createLabel({
			variables: { data: values },
		});
		context.closeModal(id);
	};

	return (
		<Form onSubmit={form.onSubmit(handleCreateLabel)} error={error} setErrors={form.setErrors}>
			{({ error }) => (
				<Stack gap="xl">
					<Box>
						<Stack gap="md">
							<TextInput
								label="Name"
								maxLength={30}
								data-autofocus
								{...form.getInputProps('name')}
							/>
							<div>
								<Text size="sm" fw={500} mb={8}>
									Color
								</Text>
								<ColorSwatches
									{...form.getInputProps('color')}
									key={form.key('color')}
								/>
							</div>
						</Stack>

						{error}
					</Box>

					<ButtonContainer>
						<Button
							variant="default"
							onClick={() => context.closeModal(id)}
							loading={loading}
						>
							Cancel
						</Button>
						<Button type="submit" loading={loading}>
							Save
						</Button>
					</ButtonContainer>
				</Stack>
			)}
		</Form>
	);
};
