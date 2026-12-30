import {
	MantineColorScheme,
	MantineProvider,
	MantineThemeOverride,
	v8CssVariablesResolver,
} from '@mantine/core';
import { ReactNode } from 'react';

import { theme } from './theme';

type AppThemeProviderProps = {
	children: ReactNode;
	themeOverride?: MantineThemeOverride;
	/** Used until the user picks a scheme; `auto` follows the system. */
	defaultColorScheme?: MantineColorScheme;
};

export function AppThemeProvider({
	children,
	themeOverride,
	defaultColorScheme = 'light',
}: AppThemeProviderProps) {
	return (
		<MantineProvider
			theme={themeOverride ?? theme}
			defaultColorScheme={defaultColorScheme}
			cssVariablesResolver={v8CssVariablesResolver}
		>
			{children}
		</MantineProvider>
	);
}
