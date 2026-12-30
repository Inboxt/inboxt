import { useLongPress } from '@mantine/hooks';
import { MouseEvent, useRef } from 'react';

/** Selects a row on long press, and ignores the click that follows when the finger lifts. */
export const useLongPressSelect = (onSelect: () => void) => {
	const wasLongPress = useRef(false);

	const handlers = useLongPress(
		() => {
			wasLongPress.current = true;
			onSelect();
		},
		{ threshold: 800 },
	);

	return {
		...handlers,
		// Not every browser sends that click, so each new press starts clean.
		onPointerDown: () => {
			wasLongPress.current = false;
		},
		onClickCapture: (e: MouseEvent) => {
			if (wasLongPress.current) {
				wasLongPress.current = false;
				e.preventDefault();
				e.stopPropagation();
			}
		},
	};
};
