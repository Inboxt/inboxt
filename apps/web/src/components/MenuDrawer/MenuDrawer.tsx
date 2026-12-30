import { Box, Divider, Drawer, Menu, UnstyledButton } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import clsx from 'clsx';
import { cloneElement, Fragment, ReactElement, ReactNode } from 'react';

import { useScreenQuery } from '~hooks/useScreenQuery';

import { menuClasses, menuClassNames, sheetClassNames } from '../menuStyles';
import surface from '../readerSurface.module.css';

type MenuItem = {
	icon: ReactElement<{ size: number }>;
	label: string;
	action: () => void;
	disabled?: boolean;
	dividerBefore?: boolean;
};

type MenuDrawerProps = {
	items: MenuItem[];
	children: ReactNode;
	label: string;
	disabled?: boolean;
	/** Set when opened from the reader, so the sheet follows the reader theme. */
	inReader?: boolean;
};

export const MenuDrawer = ({ items, children, label, disabled, inReader }: MenuDrawerProps) => {
	const isAboveXsScreen = useScreenQuery('xs', 'above');
	const iconSize = isAboveXsScreen ? 14 : 18;

	const [drawerOpened, { open: openDrawer, close: closeDrawer }] = useDisclosure(false);

	const adjustIconSize = (icon: ReactElement<{ size?: number; stroke?: number }>) => {
		return cloneElement(icon, { size: iconSize, stroke: 1.75 });
	};

	const renderMenuItems = () =>
		items.map((item, index) => (
			<Fragment key={index}>
				{item.dividerBefore && <Menu.Divider />}
				<Menu.Item
					leftSection={adjustIconSize(item.icon)}
					onClick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						item.action();
					}}
					disabled={item.disabled}
				>
					{item.label}
				</Menu.Item>
			</Fragment>
		));

	const renderDrawerItems = () =>
		items.map((item, index) => (
			<Fragment key={index}>
				{item.dividerBefore && <Divider my={6} mx={4} color="var(--app-border)" />}
				<UnstyledButton
					disabled={item.disabled}
					onClick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						closeDrawer();
						setTimeout(() => {
							item.action();
						}, 300);
					}}
					className={menuClasses.sheetItem}
					style={{ opacity: item.disabled ? 0.5 : 1 }}
				>
					{adjustIconSize(item.icon)}
					<span className={menuClasses.sheetItemLabel}>{item.label}</span>
				</UnstyledButton>
			</Fragment>
		));

	if (isAboveXsScreen) {
		return (
			<Menu offset={6} width={220} disabled={disabled} classNames={menuClassNames}>
				<Menu.Target>{children}</Menu.Target>

				<Menu.Dropdown>{renderMenuItems()}</Menu.Dropdown>
			</Menu>
		);
	}

	return (
		<>
			<Box
				onClick={(e) => {
					if (disabled) {
						return;
					}

					e.preventDefault();
					e.stopPropagation();
					openDrawer();
				}}
				style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
			>
				{children}
			</Box>

			<Drawer
				opened={drawerOpened}
				onClose={closeDrawer}
				position="bottom"
				size="auto"
				portalProps={inReader ? { target: '#reader-root' } : undefined}
				classNames={
					inReader
						? {
								...sheetClassNames,
								content: clsx(sheetClassNames.content, surface.surface),
								inner: surface.sheetInner,
							}
						: sheetClassNames
				}
				title={label}
			>
				{renderDrawerItems()}
			</Drawer>
		</>
	);
};
