import {
	Accordion,
	Alert,
	createTheme,
	Drawer,
	Menu,
	mergeThemeOverrides,
	Modal,
	Popover,
} from '@mantine/core';

import { appBaseTheme, floatingClassName } from '@inboxt/ui';

import { menuClassNames } from '~components/menuStyles';

import classes from './theme.module.css';

const easeOut = 'cubic-bezier(0.32, 0.72, 0, 1)';
const overlay = { backgroundOpacity: 0.32 };

export const appTheme = mergeThemeOverrides(
	appBaseTheme,
	createTheme({
		fontFamilyMonospace:
			'ui-monospace, SFMono-Regular, "Cascadia Mono", "Noto Sans Mono", "DejaVu Sans Mono", Menlo, Consolas, "Liberation Mono", monospace',
		components: {
			Alert: Alert.extend({
				vars: (_theme, props) => ({
					root:
						props.color === 'gray'
							? {
									'--alert-bg': 'var(--app-surface)',
									'--alert-bd': '1px solid var(--app-border)',
								}
							: {},
				}),
			}),
			Modal: Modal.extend({
				defaultProps: {
					radius: 'lg',
					overlayProps: overlay,
					transitionProps: { transition: 'pop', duration: 220, timingFunction: easeOut },
				},
				classNames: {
					content: classes.modalContent,
					header: classes.modalHeader,
					title: classes.modalTitle,
					close: classes.modalClose,
				},
			}),
			Drawer: Drawer.extend({
				defaultProps: {
					overlayProps: overlay,
					transitionProps: { duration: 320, timingFunction: easeOut },
				},
				classNames: {
					content: classes.drawerContent,
					header: classes.drawerHeader,
					title: classes.modalTitle,
					close: classes.modalClose,
				},
			}),
			Menu: Menu.extend({
				defaultProps: { transitionProps: { transition: 'pop', duration: 160 } },
				classNames: menuClassNames,
			}),
			Popover: Popover.extend({
				defaultProps: {
					radius: 'md',
					transitionProps: { transition: 'pop', duration: 160 },
				},
				classNames: { dropdown: floatingClassName },
			}),
			Accordion: Accordion.extend({
				classNames: (_theme, props) => ({
					item: props.variant === 'separated' ? classes.accordionItem : undefined,
				}),
			}),
		},
	}),
);
