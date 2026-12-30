import {
	Card,
	Checkbox,
	Combobox,
	createTheme,
	Input,
	mergeThemeOverrides,
	Tooltip,
} from '@mantine/core';

import classes from './appBase.module.css';

import { theme } from './index';

export const floatingClassName = classes.floating;

const APP_FONT_FAMILY =
	'"Inter Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const appBaseTheme = mergeThemeOverrides(
	theme,
	createTheme({
		fontFamily: APP_FONT_FAMILY,
		headings: { fontFamily: APP_FONT_FAMILY },
		// Controls sink a little when pressed, instead of Mantine's 1px nudge.
		activeClassName: classes.pressable,
		radius: { xs: '4px', sm: '10px', md: '12px', lg: '16px', xl: '32px' },
		components: {
			Checkbox: Checkbox.extend({ defaultProps: { radius: 6 } }),
			Input: Input.extend({ classNames: { input: classes.input } }),
			Card: Card.extend({
				defaultProps: { withBorder: true, radius: 'md' },
				classNames: { root: classes.card },
			}),
			Combobox: Combobox.extend({
				classNames: { dropdown: classes.floating },
			}),
			Tooltip: Tooltip.extend({ classNames: { tooltip: classes.tooltip } }),
		},
	}),
);
