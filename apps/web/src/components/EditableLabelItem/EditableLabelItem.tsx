import { useMutation } from '@apollo/client/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
	Group,
	Text,
	TextInput,
	ActionIcon,
	Stack,
	Box,
	Popover,
	ColorSwatch,
	UnstyledButton,
} from '@mantine/core';
import { useForm, schemaResolver } from '@mantine/form';
import { IconEdit, IconTrash, IconCheck, IconX, IconGripVertical } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

import { updateLabelSchema } from '@inboxt/common';
import { LABEL_DOT_RING } from '@inboxt/ui';

import { DELETE_LABEL, UPDATE_LABEL, SavedItemLabelFragmentFragment as Label } from '~lib/graphql';

import { ColorSwatches } from '../ColorSwatches';
import { Form } from '../Form';

import classes from './EditableLabelItem.module.css';

type EditableLabelItemProps = {
	label: Label;
	isEditing: boolean;
	setIsEditing: (isEditing: boolean) => void;
};

export const EditableLabelItem = ({ label, isEditing, setIsEditing }: EditableLabelItemProps) => {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
		id: label.id,
		disabled: isEditing,
	});

	const style = {
		transform: CSS.Translate.toString(transform),
		transition,
		opacity: isDragging ? 0.5 : 1,
		position: 'relative' as const,
		zIndex: isDragging ? 1 : 0,
	};

	const [updateLabel, { loading: updateLabelLoading, error: updateLabelError }] = useMutation(
		UPDATE_LABEL,
		{
			refetchQueries: ['labels', 'entries'],
		},
	);

	const [deleteLabel, { loading: deleteLabelLoading }] = useMutation(DELETE_LABEL, {
		refetchQueries: ['labels', 'entries'],
	});

	const form = useForm({
		mode: 'uncontrolled',
		initialValues: {
			name: '',
			color: '#fff',
		},
		validate: schemaResolver(updateLabelSchema),
	});

	const [color, setColor] = useState(label.color);
	const [colorOpened, setColorOpened] = useState(false);

	useEffect(() => {
		if (isEditing) {
			form.setValues({
				name: label.name,
				color: label.color,
			});
			form.clearErrors();
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isEditing, label.name, label.color]);

	const handleSave = async (values: typeof form.values) => {
		await updateLabel({
			variables: { data: { id: label.id, ...values } },
		});
		setIsEditing(false);
	};

	return (
		<Box ref={setNodeRef} style={style} px={14} py={8} bg="var(--app-surface)">
			<Group wrap="nowrap" align="center" gap="sm">
				<Box
					{...attributes}
					{...listeners}
					style={{
						cursor: isEditing ? 'default' : 'grab',
						display: 'flex',
						alignItems: 'center',
						opacity: isEditing ? 0.35 : 1,
					}}
					c="dimmed"
				>
					<IconGripVertical size={18} />
				</Box>

				{isEditing ? (
					<Form
						onSubmit={form.onSubmit(handleSave)}
						error={updateLabelError}
						flex={1}
						miw={0}
					>
						{({ error }) => (
							<Stack gap="xs">
								<Group gap="sm" wrap="nowrap">
									<Popover
										opened={colorOpened}
										onChange={setColorOpened}
										position="bottom-start"
										width={232}
									>
										<Popover.Target>
											<UnstyledButton
												className={classes.colorButton}
												aria-label="Change color"
												onClick={() => setColorOpened((opened) => !opened)}
											>
												<ColorSwatch color={color} size={14} />
											</UnstyledButton>
										</Popover.Target>
										<Popover.Dropdown p="sm">
											<ColorSwatches
												value={color}
												onChange={(value) => {
													setColor(value);
													form.setFieldValue('color', value);
													setColorOpened(false);
												}}
											/>
										</Popover.Dropdown>
									</Popover>

									<TextInput
										{...form.getInputProps('name')}
										key={form.key('name')}
										classNames={{ input: classes.nameInput }}
										aria-label="Label name"
										placeholder="Label name"
										maxLength={30}
										flex={1}
										miw={0}
										ml={-4}
										autoFocus
									/>

									<Group gap={4} wrap="nowrap">
										<ActionIcon
											type="submit"
											size={32}
											loading={updateLabelLoading}
											aria-label="Save label"
										>
											<IconCheck size={16} />
										</ActionIcon>

										<ActionIcon
											variant="subtle"
											color="gray"
											onClick={() => setIsEditing(false)}
											size={32}
											aria-label="Cancel"
										>
											<IconX size={16} />
										</ActionIcon>
									</Group>
								</Group>

								{error}
							</Stack>
						)}
					</Form>
				) : (
					<>
						<Box>
							<span
								style={{
									width: 10,
									height: 10,
									borderRadius: '50%',
									display: 'inline-block',
									flex: 'none',
									backgroundColor: label.color,
									boxShadow: LABEL_DOT_RING,
								}}
							/>
						</Box>

						<Stack gap={0} flex={1} miw={0}>
							<Text size="sm" fw={500} style={{ wordBreak: 'break-word' }}>
								{label.name}
							</Text>
						</Stack>

						<Group gap={4} wrap="nowrap" style={{ flexShrink: 0 }}>
							<ActionIcon
								variant="subtle"
								onClick={() => {
									setColor(label.color);
									setIsEditing(true);
								}}
								size={32}
								c="dimmed"
							>
								<IconEdit size={16} />
							</ActionIcon>

							<ActionIcon
								variant="subtle"
								color="red"
								loading={deleteLabelLoading}
								onClick={() =>
									void deleteLabel({ variables: { data: { id: label.id } } })
								}
								size={32}
							>
								<IconTrash size={16} />
							</ActionIcon>
						</Group>
					</>
				)}
			</Group>
		</Box>
	);
};
