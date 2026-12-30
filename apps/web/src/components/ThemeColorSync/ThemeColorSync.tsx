import { useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { useEffect } from 'react';

/** Keeps the browser and status bar the same colour as the page, in both schemes. */
export const ThemeColorSync = () => {
	const theme = useMantineTheme();
	const colorScheme = useComputedColorScheme('light');

	useEffect(() => {
		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute('content', colorScheme === 'dark' ? theme.colors.dark[7] : '#f7f6f1');
	}, [colorScheme, theme]);

	return null;
};
