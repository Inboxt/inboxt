import { Paper, Group, Text, CloseButton, Button, ThemeIcon, Stack } from '@mantine/core';
import { IconCheck, IconInfoCircle, IconX } from '@tabler/icons-react';
import { toast as sonnerToast } from 'sonner';

import classes from './CustomToast.module.css';
import { ToastProps } from './type.ts';

export const CustomToast = (props: ToastProps) => {
	const { id, title, description, action, variant = 'info' } = props;

	const icon = (() => {
		switch (variant) {
			case 'success':
				return (
					<ThemeIcon color="green" variant="light" radius="xl" size="sm">
						<IconCheck size={16} />
					</ThemeIcon>
				);
			case 'error':
				return (
					<ThemeIcon color="red" variant="light" radius="xl">
						<IconX size={16} />
					</ThemeIcon>
				);
			case 'info':
			default:
				return (
					<ThemeIcon color="blue" variant="light" radius="xl">
						<IconInfoCircle size={16} />
					</ThemeIcon>
				);
		}
	})();

	return (
		<Paper p="sm" radius="sm" withBorder className={classes.container} display="flex" mih={54}>
			<Group gap="xs" wrap="nowrap" align="center" justify="center" flex={1}>
				{icon}
				<Stack flex={1} gap={2}>
					{title && (
						<Text size="sm" fw={500} style={{ wordBreak: 'break-word' }}>
							{title}
						</Text>
					)}

					{description && (
						<Text c="dimmed" size="sm" style={{ wordBreak: 'break-word' }}>
							{description}
						</Text>
					)}
				</Stack>

				{action && (
					<Button
						size="compact-xs"
						px="md"
						variant="light"
						onClick={() => {
							action.onClick?.();
							sonnerToast.dismiss(id);
						}}
					>
						{action.label}
					</Button>
				)}

				{!action && <CloseButton onClick={() => sonnerToast.dismiss(id)} />}
			</Group>
		</Paper>
	);
};
