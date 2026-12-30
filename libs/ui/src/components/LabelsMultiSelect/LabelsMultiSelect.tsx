import {
	Combobox,
	useCombobox,
	Pill,
	PillsInput,
	Group,
	Stack,
	Checkbox,
	Text,
} from '@mantine/core';
import { useState } from 'react';

import { LABEL_DOT_RING } from '../../theme/labelColors';

type LabelValue = {
	value: string;
	label: string;
	color: string;
};

type LabelData = {
	id: string;
	name: string;
	color: string;
};

type LabelsMultiSelectProps = {
	labels: LabelData[];
	loading: boolean;
	value?: string[];
	onChange?: (value: string[]) => void;
	label?: string;
};

export const LabelsMultiSelect = ({
	labels,
	loading,
	value = [],
	onChange = () => {},
	label,
}: LabelsMultiSelectProps) => {
	const [search, setSearch] = useState('');
	const maxVisibleSelected = 3;

	const combobox = useCombobox({
		onDropdownClose: () => combobox.resetSelectedOption(),
		onDropdownOpen: () => combobox.updateSelectedOptionIndex('active'),
	});

	if (loading) {
		return null;
	}

	const labelsData: LabelValue[] =
		labels?.map((label) => ({
			value: label.id,
			label: label.name,
			color: label.color,
		})) ?? [];

	const handleValueSelect = (val: string) =>
		onChange(value.includes(val) ? value.filter((v) => v !== val) : [...value, val]);

	const handleValueRemove = (val: string) => onChange(value.filter((v) => v !== val));

	const values = value
		.slice(0, maxVisibleSelected === value.length ? maxVisibleSelected : maxVisibleSelected - 1)

		.map((id) => {
			const item = labelsData.find((l) => l.value === id);
			if (!item) {
				return null;
			}

			return (
				<Pill
					key={item.value}
					bg={item.color}
					c="white"
					withRemoveButton
					onRemove={() => handleValueRemove(item.value)}
				>
					{item.label}
				</Pill>
			);
		});

	const options = labelsData
		.filter((item) => item.label.toLowerCase().includes(search.trim().toLowerCase()))
		.map((item) => (
			<Combobox.Option
				value={item.value}
				key={item.value}
				active={value.includes(item.value)}
			>
				<Group gap="sm" justify="space-between">
					<Group gap={7}>
						<span
							style={{
								width: 10,
								height: 10,
								borderRadius: '50%',
								display: 'inline-block',
								flex: 'none',
								backgroundColor: item.color,
								boxShadow: LABEL_DOT_RING,
							}}
						/>
						<span>{item.label}</span>
					</Group>

					<Checkbox
						checked={value.includes(item.value)}
						onChange={() => {}}
						aria-hidden
						tabIndex={-1}
						style={{ pointerEvents: 'none' }}
					/>
				</Group>
			</Combobox.Option>
		));

	return (
		<Stack gap={2}>
			{label && (
				<Text fz="sm" fw={500}>
					{label}
				</Text>
			)}

			<Combobox store={combobox} onOptionSubmit={handleValueSelect}>
				<Combobox.DropdownTarget>
					<PillsInput onClick={() => combobox.openDropdown()}>
						<Pill.Group>
							{value.length > 0 && (
								<>
									{values}
									{value.length > maxVisibleSelected && (
										<Pill>+{value.length - (maxVisibleSelected - 1)} more</Pill>
									)}
								</>
							)}

							<Combobox.EventsTarget>
								<PillsInput.Field
									onFocus={() => combobox.openDropdown()}
									onBlur={() => combobox.closeDropdown()}
									value={search}
									onChange={(event) => {
										combobox.updateSelectedOptionIndex();
										setSearch(event.currentTarget.value);
									}}
									onKeyDown={(event) => {
										if (
											event.key === 'Backspace' &&
											search.length === 0 &&
											value.length > 0
										) {
											event.preventDefault();
											const lastVal = value[value.length - 1];
											if (lastVal) {
												handleValueRemove(lastVal);
											}
										}
									}}
									placeholder={value.length === 0 ? 'Search labels...' : ''}
								/>
							</Combobox.EventsTarget>
						</Pill.Group>
					</PillsInput>
				</Combobox.DropdownTarget>

				<Combobox.Dropdown>
					<Combobox.Options mah={200} style={{ overflowY: 'auto' }}>
						{options.length > 0 ? (
							options
						) : (
							<Combobox.Empty>Nothing found...</Combobox.Empty>
						)}
					</Combobox.Options>
				</Combobox.Dropdown>
			</Combobox>
		</Stack>
	);
};
