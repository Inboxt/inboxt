import { Checkbox, Group, Text } from '@mantine/core';

import { LABEL_DOT_RING } from '@inboxt/ui';

import { Label } from '~lib/graphql';

import classes from './SelectableLabel.module.css';

type SelectableLabelProps = {
	label: Pick<Label, 'id' | 'name' | 'color'>;
	checked?: boolean;
	indeterminate?: boolean;
	onChange?: (checked: boolean) => void;
};

export const SelectableLabel = ({
	label,
	checked,
	indeterminate,
	onChange,
}: SelectableLabelProps) => {
	return (
		<label className={classes.selectableLabel}>
			<Group wrap="nowrap" className={classes.selectableLabelGroup}>
				<span
					style={{
						width: 10,
						height: 10,
						borderRadius: '50%',
						display: 'inline-block',
						flex: 'none',
						backgroundColor: label.color,
						boxShadow: LABEL_DOT_RING,
					}}
				/>
				<Text size="sm" fw={500} className={classes.selectableLabelText}>
					{label.name}
				</Text>
			</Group>

			<Checkbox
				value={label.id}
				ml="auto"
				checked={checked}
				indeterminate={indeterminate}
				onChange={(event) => onChange?.(event.currentTarget.checked)}
				onClick={(e) => e.stopPropagation()}
			/>
		</label>
	);
};
