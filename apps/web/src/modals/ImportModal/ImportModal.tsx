import { useQuery } from '@apollo/client/react';
import { Button, FileButton, Stack, Text, UnstyledButton } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';
import { IconCsv, IconZip, IconFileCheck, IconUpload } from '@tabler/icons-react';
import { ReactNode, useState } from 'react';

import { LabelsMultiSelect } from '@inboxt/ui';

import { ButtonContainer } from '~components/ButtonContainer';
import { Form } from '~components/Form';
import { SettingsGroup, SettingsRow } from '~components/SettingsGroup';
import { toastInfo } from '~components/Toast';
import { Label, LABELS } from '~lib/graphql';

import classes from './ImportModal.module.css';

type ImportType = 'CSV' | 'ZIP_ARCHIVE';

export type ImportModalProps = {
	type?: ImportType;
};

const importOptions: {
	type: ImportType;
	label: string;
	icon: ReactNode;
	description: string;
	accept: string;
}[] = [
	{
		type: 'CSV',
		label: 'CSV file',
		icon: <IconCsv size={20} />,
		description:
			'Import a CSV file with the columns: name, url, description, date, and labels. Labels can be separated by commas (for example: home, reading, long label). This import might take some time to finish.',
		accept: '.csv,text/csv',
	},
	{
		type: 'ZIP_ARCHIVE',
		label: 'Inboxt / other ZIP',
		icon: <IconZip size={20} />,
		description:
			'Import a ZIP file exported from Inboxt, or any ZIP that contains HTML files or folders. If you import regular HTML files, any file with “newsletter” or “email” in its name will be saved as a newsletter.',
		accept: '.zip,application/zip',
	},
];

export const ImportModal = ({ id, context }: ContextModalProps<ImportModalProps>) => {
	const [selectedType, setSelectedType] = useState<ImportType | null>(null);
	const [file, setFile] = useState<File | null>(null);
	const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([]);
	const [loading, setLoading] = useState(false);
	const [importError, setImportError] = useState<string>();

	const { data: labelsData, loading: labelsLoading } = useQuery(LABELS, {
		fetchPolicy: 'cache-and-network',
		notifyOnNetworkStatusChange: true,
	});

	const selectedOption = importOptions.find((opt) => opt.type === selectedType);

	const handleImport = async () => {
		if (!selectedType) {
			setImportError('Please choose an import source.');
			return;
		}

		if (!file) {
			setImportError('Please select a file to import.');
			return;
		}

		setLoading(true);
		setImportError(undefined);

		try {
			const formData = new FormData();
			formData.append('file', file);
			formData.append('type', selectedType);

			for (const labelId of selectedLabelIds) {
				formData.append('labelIds', labelId);
			}

			const response = await fetch('/api/import', {
				method: 'POST',
				body: formData,
				credentials: 'include',
			});

			if (!response.ok) {
				const error = (await response.json()) as { message?: string };
				setImportError(error.message || 'Failed to upload file.');
				return;
			}

			toastInfo({
				title: 'Import started',
				description: 'Your items will appear as they are processed.',
			});

			context.closeModal(id);
		} catch (err) {
			console.error(err);
			setImportError('Internal server error.');
		} finally {
			setLoading(false);
		}
	};

	return (
		<Form
			onSubmit={(e) => {
				e.preventDefault();
				void handleImport();
			}}
			error={importError}
		>
			{({ error }) => (
				<Stack gap="xl" flex={1}>
					{!selectedType && (
						<Stack gap="sm">
							<SettingsGroup>
								{importOptions.map((opt) => (
									<SettingsRow
										key={opt.type}
										icon={opt.icon}
										title={opt.label}
										description={opt.description}
										onClick={() => setSelectedType(opt.type)}
									/>
								))}
							</SettingsGroup>

							<Text size="xs" c="dimmed">
								CSV imports might take a bit longer. Items appear in your library as
								they are processed in the background.
							</Text>
						</Stack>
					)}

					{selectedType && selectedOption && (
						<Stack gap="md">
							<SettingsGroup>
								<SettingsRow
									icon={selectedOption.icon}
									title={selectedOption.label}
									description={selectedOption.description}
								/>
							</SettingsGroup>

							<FileButton onChange={setFile} accept={selectedOption.accept}>
								{(props) => (
									<UnstyledButton
										{...props}
										className={classes.dropzone}
										data-filled={file ? true : undefined}
										onDragOver={(event) => event.preventDefault()}
										onDrop={(event) => {
											event.preventDefault();
											setFile(event.dataTransfer.files[0] ?? null);
										}}
									>
										{file ? (
											<IconFileCheck size={24} />
										) : (
											<IconUpload size={24} />
										)}
										<Text size="sm" fw={600} style={{ wordBreak: 'break-all' }}>
											{file ? file.name : 'Choose a file or drop it here'}
										</Text>
										<Text size="xs" c="dimmed">
											{file
												? 'Click to choose a different file'
												: selectedType === 'CSV'
													? '.csv'
													: '.zip'}
										</Text>
									</UnstyledButton>
								)}
							</FileButton>

							<LabelsMultiSelect
								label="Apply labels (optional)"
								labels={labelsData?.labels as Label[]}
								loading={labelsLoading}
								value={selectedLabelIds}
								onChange={setSelectedLabelIds}
							/>

							{error}
						</Stack>
					)}

					<ButtonContainer mt="auto">
						<Button
							variant="default"
							onClick={() => {
								if (selectedType) {
									setSelectedType(null);
									setFile(null);
									setImportError(undefined);
								} else {
									context.closeModal(id);
								}
							}}
							disabled={loading}
						>
							{selectedType ? 'Back' : 'Cancel'}
						</Button>
						<Button type="submit" loading={loading} disabled={!selectedType}>
							Import
						</Button>
					</ButtonContainer>
				</Stack>
			)}
		</Form>
	);
};
