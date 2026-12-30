import { useMantineColorScheme } from '@mantine/core';
import { useColorScheme, useLocalStorage } from '@mantine/hooks';
import { useMemo } from 'react';

import {
	READER_DEFAULT_SETTINGS,
	ReaderContentSettings,
	ReaderTheme,
	ReaderThemeName,
	ReaderThemeTokens,
} from '@inboxt/common';

const SYSTEM_SANS =
	'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

const SYSTEM_SERIF =
	'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif, "Apple Color Emoji", "Segoe UI Emoji"';

/** The bundled ones are loaded in `main.css`; the browser fetches a file only once it's used. */
export const READER_FONT_STACKS: Record<ReaderContentSettings['font'], string> = {
	Inter: `"Inter Variable", ${SYSTEM_SANS}`,
	'Sans-serif': SYSTEM_SANS,
	Literata: `"Literata Variable", ${SYSTEM_SERIF}`,
	'Source Serif': `"Source Serif 4 Variable", ${SYSTEM_SERIF}`,
	Serif: SYSTEM_SERIF,
	Atkinson: `"Atkinson Hyperlegible Next Variable", ${SYSTEM_SANS}`,
	Monospace: 'var(--mantine-font-family-monospace)',
};

function mapFontWeight(weight: ReaderContentSettings['fontWeight']) {
	if (weight === 'Light') {
		return 300;
	}
	if (weight === 'Bold') {
		return 700;
	}

	return 400; // Regular
}

export function makeReaderResolver(
	themeTokens: ReaderThemeTokens,
	settings: ReaderContentSettings,
) {
	return () => ({
		variables: {
			'--mantine-color-body': themeTokens.background,
			'--mantine-color-text': themeTokens.text,
			'--reader-border-color': themeTokens.border,
			'--reader-link-color': themeTokens.link || 'var(--mantine-color-anchor)',
			'--reader-visited-link-color': themeTokens.visitedLink || 'var(--mantine-color-anchor)',
			'--reader-highlight-color': themeTokens.highlight,
			'--reader-code-bg': themeTokens.codeBackground,
			'--reader-blockquote-bg': themeTokens.blockquoteBackground,
			'--reader-font-size': `${settings.textSize}px`,
			'--reader-line-height': String(settings.lineHeight),
			'--reader-letter-spacing': `${settings.letterSpacing}em`,
			'--reader-word-spacing': `${settings.wordSpacing}em`,
			'--reader-text-align': settings.alignment.toLowerCase(),
			'--reader-font-family': READER_FONT_STACKS[settings.font] ?? READER_FONT_STACKS.Inter,
			'--reader-font-weight': String(mapFontWeight(settings.fontWeight)),
			'--reader-content-width': `${settings.contentWidth}em`,
		},
		light: {},
		dark: {},
	});
}

export function useReaderSettings() {
	const systemScheme = useColorScheme('light', { getInitialValueInEffect: true });
	const { colorScheme } = useMantineColorScheme();

	const [theme, setTheme] = useLocalStorage<ReaderTheme>({
		key: 'reader-theme',
		defaultValue: 'auto',
		getInitialValueInEffect: true,
	});

	const [contentSettings, setContentSettings] = useLocalStorage<ReaderContentSettings>({
		key: 'reading-settings',
		defaultValue: READER_DEFAULT_SETTINGS,
	});

	const effectiveTheme: ReaderThemeName = useMemo(() => {
		if (theme === 'auto') {
			if (colorScheme === 'auto') {
				return systemScheme === 'dark' ? 'dark' : 'light';
			}

			return colorScheme === 'dark' ? 'dark' : 'light';
		}
		return theme;
	}, [theme, colorScheme, systemScheme]);

	const setReaderTheme = (value: ReaderTheme) => setTheme(value);
	return { theme, setReaderTheme, effectiveTheme, contentSettings, setContentSettings };
}
