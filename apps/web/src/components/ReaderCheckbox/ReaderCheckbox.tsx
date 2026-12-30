import { Checkbox, CheckboxProps } from '@mantine/core';

import classes from './ReaderCheckbox.module.css';

export const ReaderCheckbox = (props: CheckboxProps) => {
	return (
		<Checkbox
			size="header"
			{...props}
			classNames={{ input: classes.input, inner: classes.inner }}
		/>
	);
};
