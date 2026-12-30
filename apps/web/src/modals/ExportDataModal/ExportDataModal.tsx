import { useMutation, useQuery } from '@apollo/client/react';
import { Button, Skeleton, Stack, Text, TextInput, Box } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';
import { useState } from 'react';

import { ButtonContainer } from '~components/ButtonContainer';
import { Form } from '~components/Form';
import { OptionList } from '~components/OptionList';
import { toastInfo } from '~components/Toast';
import { ACTIVE_USER, REQUEST_EXPORT } from '~lib/graphql';
import { ExportHighlightsFormat, ExportType } from '~lib/graphql';

export type ExportDataModalProps = {
	type: ExportType;
};

export const ExportDataModal = ({
	id,
	context,
	innerProps,
}: ContextModalProps<ExportDataModalProps>) => {
	const [formatForHighlights, setFormatForHighlights] = useState<ExportHighlightsFormat>(
		ExportHighlightsFormat.Html,
	);
	const { data, loading } = useQuery(ACTIVE_USER, { fetchPolicy: 'network-only' });
	const [requestExport, { loading: loadingRequestExport, error: requestExportError }] =
		useMutation(REQUEST_EXPORT);

	const { type } = innerProps;

	const handleRequestExport = async () => {
		const res = await requestExport({ variables: { data: { type, formatForHighlights } } });
		const dataUrl = res.data?.requestExport as string;
		if (!dataUrl || !dataUrl.startsWith('data:')) {
			toastInfo({
				title: 'Export requested',
				description: 'We’ll email you a download link when it’s ready.',
			});

			context.closeModal(id);
			return;
		}

		const filenameParam = dataUrl.split('#filename=')[1];
		const filename = filenameParam ? decodeURIComponent(filenameParam) : 'export.txt';

		const a = document.createElement('a');
		a.href = dataUrl;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		a.remove();

		context.closeAll();
	};

	return (
		<Form
			onSubmit={(e) => {
				e.preventDefault();
				void handleRequestExport();
			}}
			error={requestExportError}
		>
			{({ error }) => (
				<Stack gap="xl" flex={1}>
					<Box>
						<Stack gap="md">
							<Text size="sm">
								{type === ExportType.All
									? 'Request a full account export. It includes your saved items, highlights, labels, and metadata. We’ll email you a download link when it’s ready. Large exports can take a while to complete.'
									: 'Export your highlights instantly in your chosen format. The file will download directly in your browser.'}
							</Text>

							{type === ExportType.All && loading && <Skeleton height={80} />}
							{type === ExportType.All && !loading && (
								<TextInput
									variant="filled"
									label="Email address"
									value={data?.me?.emailAddress}
									readOnly
									description="If this address is incorrect, please update it in your profile."
								/>
							)}

							<OptionList
								label={type === ExportType.All ? 'Highlights format' : 'Format'}
								value={formatForHighlights}
								onChange={setFormatForHighlights}
								options={[
									{
										value: ExportHighlightsFormat.Html,
										label: 'HTML',
										description: 'Opens in any browser',
									},
									{
										value: ExportHighlightsFormat.Markdown,
										label: 'Markdown',
										description: 'For note apps such as Obsidian',
									},
									{
										value: ExportHighlightsFormat.Text,
										label: 'Plain text',
										description: 'Just the words, no formatting',
									},
								]}
							/>

							{error}
						</Stack>
					</Box>

					<ButtonContainer mt="auto">
						<Button
							variant="default"
							onClick={() => context.closeModal(id)}
							loading={loadingRequestExport}
						>
							Cancel
						</Button>

						<Button type="submit" loading={loadingRequestExport}>
							Export {type === ExportType.All ? 'all data' : 'highlights'}
						</Button>
					</ButtonContainer>
				</Stack>
			)}
		</Form>
	);
};
