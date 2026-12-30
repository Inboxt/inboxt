import { Box, Group, Text, Title } from '@mantine/core';
import { ReactNode } from 'react';

import classes from './Screen.module.css';

export const Dot = () => <span className={classes.dot} />;

export const Screen = ({
	title,
	subtitle,
	children,
}: {
	title: string;
	subtitle: string;
	children: ReactNode;
}) => (
	<Box className={classes.column}>
		<Group gap={8} justify="center" mb={28}>
			<Dot />
			<Text fz={19} fw={700}>
				inboxt
			</Text>
		</Group>

		<Title order={1} className={classes.title}>
			{title}
		</Title>
		<Text className={classes.subtitle}>{subtitle}</Text>

		{children}
	</Box>
);
