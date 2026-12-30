import { ActionIcon, Box, Drawer, MantineRadius, Popover, Tooltip } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import clsx from 'clsx';
import { forwardRef, ReactNode, MouseEvent, useState } from 'react';

import { useScreenQuery } from '~hooks/useScreenQuery';

import { sheetClassNames } from '../menuStyles';
import surface from '../readerSurface.module.css';

type ReaderSettingsOptionProps = {
	onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
	label: string;
	icon: ReactNode;
	disabled?: boolean;
	radius?: MantineRadius;
	size?: string | number;
	hideTooltip?: boolean;
};

const ReaderSettingsOption = forwardRef<HTMLButtonElement, ReaderSettingsOptionProps>(
	({ onClick, label, icon, disabled, radius, size = 'lg', hideTooltip }, ref) => {
		return (
			<Tooltip label={label} position="right" offset={16} disabled={disabled || hideTooltip}>
				<ActionIcon
					variant="subtle"
					color="text"
					onClick={onClick}
					size={size}
					ref={ref}
					disabled={disabled}
					radius={radius}
				>
					{icon}
				</ActionIcon>
			</Tooltip>
		);
	},
);

interface ReaderSettingsPopoverProps extends ReaderSettingsOptionProps {
	children?: ReactNode;
}

export const ReaderSettingsPopover = ({
	children,
	onClick,
	label,
	icon,
	disabled,
	radius,
	size,
}: ReaderSettingsPopoverProps) => {
	const isAboveXsScreen = useScreenQuery('xs', 'above');
	const [popoverOpened, setPopoverOpened] = useState(false);
	const [drawerOpened, { open: openDrawer, close: closeDrawer }] = useDisclosure(false);

	if (onClick) {
		return (
			<ReaderSettingsOption
				onClick={onClick}
				icon={icon}
				label={label}
				disabled={disabled}
				radius={radius}
				size={size}
			/>
		);
	}

	if (isAboveXsScreen) {
		return (
			<Popover
				width={300}
				portalProps={{ target: '#reader-root' }}
				position="right-start"
				disabled={!children || disabled}
				offset={16}
				opened={popoverOpened}
				onChange={setPopoverOpened}
				classNames={{ dropdown: surface.surface }}
			>
				<Popover.Target>
					<ReaderSettingsOption
						icon={icon}
						label={label}
						disabled={disabled}
						radius={radius}
						size={size}
						hideTooltip={popoverOpened}
						onClick={() => setPopoverOpened((opened) => !opened)}
					/>
				</Popover.Target>
				<Popover.Dropdown p={14} mah="calc(100dvh - 32px)" style={{ overflowY: 'auto' }}>
					{children}
				</Popover.Dropdown>
			</Popover>
		);
	}

	return (
		<>
			<ReaderSettingsOption
				icon={icon}
				label={label}
				onClick={openDrawer}
				disabled={disabled}
				radius={radius}
				size={size}
			/>

			<Drawer
				opened={drawerOpened}
				onClose={closeDrawer}
				position="bottom"
				portalProps={{ target: '#reader-root' }}
				size="auto"
				classNames={{
					...sheetClassNames,
					content: clsx(sheetClassNames.content, surface.surface),
					inner: surface.sheetInner,
				}}
				title={label}
			>
				<Box px={8} pt={8}>
					{children}
				</Box>
			</Drawer>
		</>
	);
};
