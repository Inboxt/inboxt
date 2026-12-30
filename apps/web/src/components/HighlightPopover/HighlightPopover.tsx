import { Popover, Box, Button } from '@mantine/core';
import clsx from 'clsx';
import { ReactNode, useEffect, useState } from 'react';

import surface from '../readerSurface.module.css';

import classes from './HighlightPopover.module.css';

type HighlightPopoverProps = {
	visible: boolean;
	/** What the tooltip points at; measured again on every scroll so it stays with the text. */
	anchor: { getBoundingClientRect: () => DOMRect } | null;
	buttonLabel: string;
	buttonIcon?: ReactNode;
	onButtonClick: () => void;
};

export const HighlightPopover = ({
	visible,
	anchor,
	buttonLabel,
	buttonIcon,
	onButtonClick,
}: HighlightPopoverProps) => {
	const [, setTick] = useState(0);

	useEffect(() => {
		if (!visible) {
			return;
		}

		const remeasure = () => setTick((tick) => tick + 1);
		window.addEventListener('scroll', remeasure, true);
		window.addEventListener('resize', remeasure);

		return () => {
			window.removeEventListener('scroll', remeasure, true);
			window.removeEventListener('resize', remeasure);
		};
	}, [visible]);

	const rect = visible ? anchor?.getBoundingClientRect() : undefined;
	// No width means a highlight that was just removed from the page.
	if (!rect || rect.width === 0 || rect.bottom < 0 || rect.top > window.innerHeight) {
		return null;
	}

	return (
		<Popover
			opened
			withArrow
			position="top"
			withinPortal
			portalProps={{ target: '#reader-root' }}
			classNames={{
				arrow: classes.popoverArrow,
				dropdown: clsx(surface.surface, classes.popoverDropdown),
			}}
			arrowSize={12}
			radius="md"
		>
			<Popover.Target>
				<Box
					className={classes.popoverContent}
					style={{
						top: rect.top,
						left: rect.left,
						width: rect.width,
						height: rect.height,
					}}
				/>
			</Popover.Target>
			<Popover.Dropdown data-highlight-popover>
				<Button
					variant="subtle"
					color="var(--mantine-color-text)"
					size="compact-sm"
					leftSection={buttonIcon}
					onClick={onButtonClick}
				>
					{buttonLabel}
				</Button>
			</Popover.Dropdown>
		</Popover>
	);
};
