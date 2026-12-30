import { Group, Text } from '@mantine/core';

type AppNameProps = {
	size?: 'sm' | 'lg';
};

export const AppName = ({ size = 'sm' }: AppNameProps) => {
	const isLarge = size === 'lg';
	const dot = isLarge ? 16 : 10;

	return (
		<Group gap={isLarge ? 12 : 8} wrap="nowrap">
			<span
				style={{
					width: dot,
					height: dot,
					flex: 'none',
					borderRadius: '50%',
					backgroundColor: 'var(--mantine-color-primary-filled)',
				}}
			/>
			<Text fz={isLarge ? 40 : 22} fw={700} lh={1.3} style={{ letterSpacing: '-0.02em' }}>
				inboxt
			</Text>
		</Group>
	);
};
