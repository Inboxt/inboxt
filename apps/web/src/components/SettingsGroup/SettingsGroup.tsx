import { Box, UnstyledButton } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import clsx from 'clsx';
import { ReactNode } from 'react';

import classes from './SettingsGroup.module.css';

export const SettingsGroup = ({ title, children }: { title?: string; children: ReactNode }) => (
	<div>
		{title && <h3 className={classes.heading}>{title}</h3>}
		<div className={classes.group}>{children}</div>
	</div>
);

type SettingsRowProps = {
	title: ReactNode;
	description?: ReactNode;
	icon?: ReactNode;
	action?: ReactNode;
	onClick?: () => void;
	href?: string;
	danger?: boolean;
	selected?: boolean;
};

export const SettingsRow = ({
	title,
	description,
	icon,
	action,
	onClick,
	href,
	danger,
	selected,
}: SettingsRowProps) => {
	const content = (
		<>
			{icon}
			<Box flex={1} miw={0}>
				<div className={classes.title}>{title}</div>
				{description && <div className={classes.description}>{description}</div>}
			</Box>
			{action}
			{!action && (onClick || href) && (
				<IconChevronRight size={16} color="var(--app-subtle)" style={{ flexShrink: 0 }} />
			)}
		</>
	);
	const className = clsx(classes.row, danger && classes.danger);

	if (href) {
		return (
			<a className={className} href={href}>
				{content}
			</a>
		);
	}

	if (onClick) {
		return (
			<UnstyledButton className={className} onClick={onClick} aria-pressed={selected}>
				{content}
			</UnstyledButton>
		);
	}

	return <div className={className}>{content}</div>;
};
