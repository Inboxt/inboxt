import { Box, Drawer, Paper, Text, UnstyledButton } from '@mantine/core';
import { IconExternalLink, IconLink, IconPlus } from '@tabler/icons-react';
import clsx from 'clsx';
import { useEffect, useRef } from 'react';

import { menuClasses, sheetClassNames } from '~components/menuStyles';
import { useScreenQuery } from '~hooks/useScreenQuery';

import surface from '../readerSurface.module.css';

type ReaderLinkActionsProps = {
	linkActions: {
		url: string;
		x: number;
		y: number;
	} | null;
	onClose: () => void;
	onSaveLink: () => void;
	onOpenLink: () => void;
	onCopyLink: () => void;
};

const splitUrl = (url: string) => {
	try {
		const { hostname, pathname, search } = new URL(url);
		const path = `${pathname}${search}`;

		return { hostname: hostname || url, path: path === '/' ? '' : path };
	} catch {
		return { hostname: url, path: '' };
	}
};

export const ReaderLinkActions = ({
	linkActions,
	onClose,
	onSaveLink,
	onOpenLink,
	onCopyLink,
}: ReaderLinkActionsProps) => {
	const isAboveXsScreen = useScreenQuery('xs', 'above');
	const linkActionsRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!linkActions || !isAboveXsScreen) {
			return;
		}

		const handleOutsideClick = (event: MouseEvent) => {
			const target = event.target as Node | null;
			if (linkActionsRef.current?.contains(target)) {
				return;
			}

			onClose();
		};

		const handleEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};

		document.addEventListener('mousedown', handleOutsideClick);
		document.addEventListener('keydown', handleEscape);
		window.addEventListener('scroll', onClose, true);

		return () => {
			document.removeEventListener('mousedown', handleOutsideClick);
			document.removeEventListener('keydown', handleEscape);
			window.removeEventListener('scroll', onClose, true);
		};
	}, [linkActions, onClose, isAboveXsScreen]);

	if (!linkActions) {
		return null;
	}

	const desktopPanelWidth = 240;
	const edgePadding = 12;
	const panelOffset = 12;
	const estimatedPanelHeight = 180;

	const desktopMinX = desktopPanelWidth / 2 + edgePadding;
	const desktopMaxX = window.innerWidth - desktopPanelWidth / 2 - edgePadding;
	const boundedDesktopX = Math.max(desktopMinX, Math.min(linkActions.x, desktopMaxX));
	const canOpenAbove = linkActions.y - estimatedPanelHeight - panelOffset > edgePadding;
	const desktopTop = canOpenAbove
		? Math.max(edgePadding, linkActions.y - panelOffset)
		: Math.min(window.innerHeight - edgePadding, linkActions.y + panelOffset);
	const desktopTransform = canOpenAbove ? 'translate(-50%, -100%)' : 'translate(-50%, 0)';

	const itemClass = isAboveXsScreen
		? clsx(menuClasses.item, menuClasses.buttonItem)
		: menuClasses.sheetItem;
	const actions = [
		{ label: 'Save to Inboxt', icon: IconPlus, onClick: onSaveLink },
		{ label: 'Open link', icon: IconExternalLink, onClick: onOpenLink },
		{ label: 'Copy link', icon: IconLink, onClick: onCopyLink },
	].map(({ label, icon: Icon, onClick }) => (
		<UnstyledButton key={label} className={itemClass} onClick={onClick}>
			<Icon size={isAboveXsScreen ? 16 : 18} stroke={1.75} />
			{label}
		</UnstyledButton>
	));
	const { hostname, path } = splitUrl(linkActions.url);
	const url = (
		<Box px={10} pt={4} pb={8} mb={4} style={{ borderBottom: '1px solid var(--app-border)' }}>
			<Text component="div" size="sm" fw={700} truncate="end">
				{hostname}
			</Text>
			{path && (
				<Text component="div" size="xs" c="var(--app-muted)" truncate="end">
					{path}
				</Text>
			)}
		</Box>
	);

	if (!isAboveXsScreen) {
		return (
			<Drawer
				opened
				onClose={onClose}
				position="bottom"
				portalProps={{ target: '#reader-root' }}
				size="auto"
				title="Link options"
				classNames={{
					...sheetClassNames,
					content: clsx(sheetClassNames.content, surface.surface),
					inner: surface.sheetInner,
				}}
			>
				{url}
				{actions}
			</Drawer>
		);
	}

	return (
		<Paper
			ref={linkActionsRef}
			className={clsx(menuClasses.dropdown, surface.surface)}
			style={{
				position: 'fixed',
				top: desktopTop,
				left: boundedDesktopX,
				transform: desktopTransform,
				zIndex: 450,
				width: desktopPanelWidth,
				maxWidth: 'calc(100vw - 24px)',
			}}
		>
			{url}
			{actions}
		</Paper>
	);
};
