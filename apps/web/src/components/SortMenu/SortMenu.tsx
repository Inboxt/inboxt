import { Menu, UnstyledButton } from '@mantine/core';
import {
	IconCheck,
	IconChevronDown,
	IconSortAscending,
	IconSortDescending,
} from '@tabler/icons-react';
import { Fragment } from 'react';

import { SORT_VALUES } from '@inboxt/common';

import { menuClassNames } from '../menuStyles';

import classes from './SortMenu.module.css';

type SortValue = (typeof SORT_VALUES)[number];

const SORT_GROUPS: { label: string; options: [SortValue, string][] }[] = [
	{
		label: 'Date saved',
		options: [
			['date_desc', 'Newest'],
			['date_asc', 'Oldest'],
		],
	},
	{
		label: 'Title',
		options: [
			['title_asc', 'Title A–Z'],
			['title_desc', 'Title Z–A'],
		],
	},
	{
		label: 'Reading progress',
		options: [
			['reading-progress_desc', 'Most read'],
			['reading-progress_asc', 'Least read'],
		],
	},
	{
		label: 'Reading time',
		options: [
			['reading-time_asc', 'Shortest'],
			['reading-time_desc', 'Longest'],
		],
	},
];

const LABELS = new Map(SORT_GROUPS.flatMap((group) => group.options));

type SortMenuProps = {
	value: SortValue;
	onChange: (value: SortValue) => void;
};

export const SortMenu = ({ value, onChange }: SortMenuProps) => {
	const DirectionIcon = value.endsWith('_asc') ? IconSortAscending : IconSortDescending;

	return (
		<Menu position="bottom-end" width={200} offset={6} classNames={menuClassNames}>
			<Menu.Target>
				<UnstyledButton className={classes.trigger} aria-label="Sort items">
					<DirectionIcon size={16} stroke={1.75} />
					<span className={classes.value}>{LABELS.get(value)}</span>
					<IconChevronDown
						className={classes.chevron}
						size={13}
						color="var(--app-muted)"
					/>
				</UnstyledButton>
			</Menu.Target>

			<Menu.Dropdown>
				{SORT_GROUPS.map((group, index) => (
					<Fragment key={group.label}>
						{index > 0 && <Menu.Divider />}
						<Menu.Label>{group.label}</Menu.Label>

						{group.options.map(([option, label]) => (
							<Menu.Item
								key={option}
								className={option === value ? classes.selected : undefined}
								onClick={() => onChange(option)}
								rightSection={option === value ? <IconCheck size={14} /> : null}
							>
								{label}
							</Menu.Item>
						))}
					</Fragment>
				))}
			</Menu.Dropdown>
		</Menu>
	);
};
