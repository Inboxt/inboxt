import { UnstyledButton } from '@mantine/core';

import { READER_THEMES, ReaderTheme } from '@inboxt/common';

import { useReaderSettings } from '~hooks/useReaderSettings.tsx';

import classes from './FormReadingThemeSettings.module.css';

export const FormReadingThemeSettings = () => {
	const { theme, setReaderTheme } = useReaderSettings();

	const themeOptions: ReaderTheme[] = [
		'auto',
		...(Object.keys(READER_THEMES) as (keyof typeof READER_THEMES)[]),
	];

	return (
		<div className={classes.grid} role="radiogroup" aria-label="Reader theme">
			{themeOptions.map((value) => {
				const preview =
					value === 'auto'
						? {
								background: `linear-gradient(105deg, ${READER_THEMES.light.background} 50%, ${READER_THEMES.dark.background} 50%)`,
								color: '#808080',
							}
						: {
								background: READER_THEMES[value].background,
								color: READER_THEMES[value].text,
							};

				return (
					<UnstyledButton
						key={value}
						role="radio"
						aria-checked={theme === value}
						className={classes.tile}
						onClick={() => setReaderTheme(value)}
					>
						<span className={classes.preview} style={preview} aria-hidden>
							Aa
						</span>
						{value.charAt(0).toUpperCase() + value.slice(1)}
					</UnstyledButton>
				);
			})}
		</div>
	);
};
