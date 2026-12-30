import { Anchor, Box } from '@mantine/core';
import { ReactNode } from 'react';

import classes from './AuthPanel.module.css';

type AuthPanelProps = {
	children: ReactNode;
	backLabel?: string;
	onBack?: () => void;
};

export const AuthPanel = ({ children, backLabel = 'Back', onBack }: AuthPanelProps) => (
	<>
		<Box className={classes.panel}>{children}</Box>

		{onBack && (
			<Anchor component="button" type="button" className={classes.back} onClick={onBack}>
				← {backLabel}
			</Anchor>
		)}
	</>
);
