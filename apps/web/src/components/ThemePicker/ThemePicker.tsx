import { MantineColorScheme, UnstyledButton } from '@mantine/core';

import classes from './ThemePicker.module.css';

const OPTIONS: { value: MantineColorScheme; label: string; panes: string[] }[] = [
	{ value: 'light', label: 'Light', panes: ['light'] },
	{ value: 'dark', label: 'Dark', panes: ['dark'] },
	{ value: 'auto', label: 'System', panes: ['light', 'dark'] },
];

type ThemePickerProps = {
	value: MantineColorScheme;
	onChange: (value: MantineColorScheme) => void;
};

export const ThemePicker = ({ value, onChange }: ThemePickerProps) => (
	<div className={classes.grid} role="radiogroup" aria-label="Theme">
		{OPTIONS.map((option) => (
			<UnstyledButton
				key={option.value}
				role="radio"
				aria-checked={value === option.value}
				className={classes.tile}
				onClick={() => onChange(option.value)}
			>
				<span className={classes.preview} aria-hidden>
					{option.panes.map((scheme) => (
						<span key={scheme} className={classes.pane} data-scheme={scheme}>
							<span />
							<span />
							<span />
						</span>
					))}
				</span>
				{option.label}
			</UnstyledButton>
		))}
	</div>
);
