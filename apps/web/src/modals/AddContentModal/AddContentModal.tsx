import { useMutation, useQuery } from '@apollo/client/react';
import { Button, Stack, TextInput, Box } from '@mantine/core';
import { useForm, schemaResolver } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';

import { addItemFromUrlSchema } from '@inboxt/common';
import { LabelsMultiSelect } from '@inboxt/ui';

import { ButtonContainer } from '~components/ButtonContainer';
import { Form } from '~components/Form';
import { toastInfo } from '~components/Toast';
import { ADD_ARTICLE_FROM_URL, ENTRIES, Label, LABELS, NAV_COUNTS } from '~lib/graphql';

export const AddContentModal = ({ id, context }: ContextModalProps) => {
	const [addItemFromUrlMutation, { loading, error }] = useMutation(ADD_ARTICLE_FROM_URL);
	const { data: labelsData, loading: labelsLoading } = useQuery(LABELS, {
		fetchPolicy: 'cache-and-network',
		notifyOnNetworkStatusChange: true,
	});

	const form = useForm({
		mode: 'uncontrolled',
		initialValues: {
			url: '',
			labels: [] as string[],
		},
		validate: schemaResolver(addItemFromUrlSchema),
	});

	const handleAddContent = async (values: typeof form.values) => {
		await addItemFromUrlMutation({
			variables: {
				data: {
					url: values.url,
					labelIds: values.labels,
				},
			},
			refetchQueries: [ENTRIES, NAV_COUNTS],
		});

		toastInfo({
			title: 'Link added for processing',
			description: 'We’re fetching and analyzing it in the background.',
		});

		context.closeModal(id);
	};

	return (
		<Form onSubmit={form.onSubmit(handleAddContent)} error={error} setErrors={form.setErrors}>
			{({ error }) => (
				<Stack gap="xl">
					<Box>
						<Stack gap="md">
							<TextInput
								placeholder="https://inboxt.app/"
								key={form.key('url')}
								{...form.getInputProps('url')}
								label="Page URL"
							/>

							<LabelsMultiSelect
								label="Labels"
								labels={labelsData?.labels as Label[]}
								loading={labelsLoading}
								value={form.getValues().labels}
								onChange={(value) => form.setFieldValue('labels', value)}
							/>

							{error}
						</Stack>
					</Box>

					<ButtonContainer>
						<Button
							variant="default"
							loading={loading}
							onClick={() => context.closeModal(id)}
						>
							Cancel
						</Button>

						<Button type="submit" loading={loading}>
							Add
						</Button>
					</ButtonContainer>
				</Stack>
			)}
		</Form>
	);
};
