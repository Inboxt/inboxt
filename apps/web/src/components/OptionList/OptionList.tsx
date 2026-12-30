import { IconCheck } from '@tabler/icons-react';

import { SettingsGroup, SettingsRow } from '~components/SettingsGroup';

type OptionListProps<T extends string> = {
	label: string;
	value: T;
	options: { value: T; label: string; description: string }[];
	onChange: (value: T) => void;
};

export const OptionList = <T extends string>({
	label,
	value,
	options,
	onChange,
}: OptionListProps<T>) => (
	<SettingsGroup title={label}>
		{options.map((option) => (
			<SettingsRow
				key={option.value}
				title={option.label}
				description={option.description}
				selected={value === option.value}
				onClick={() => onChange(option.value)}
				action={
					<IconCheck
						size={18}
						color="var(--mantine-color-primary-filled)"
						style={{ visibility: value === option.value ? 'visible' : 'hidden' }}
					/>
				}
			/>
		))}
	</SettingsGroup>
);
