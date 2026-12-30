import { useQuery } from '@apollo/client/react';
import { ActionIcon, Combobox, Pill, PillsInput, Tooltip, useCombobox } from '@mantine/core';
import { IconDeviceFloppy, IconSearch } from '@tabler/icons-react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';

import { LABELS } from '~lib/graphql';
import { modals } from '~modals/modals';
import { Route } from '~routes/_auth._main';
import { formatLabelForQuery } from '~utils/formatLabelForQuery.ts';

import { menuClasses, menuClassNames } from '../menuStyles';

import classes from './AppSearch.module.css';

// Keys the backend's query parser actually recognizes as filters (see
// EntryManagerService.parseQuery) - anything else with a colon (a URL typed
// as free text, for instance) must stay plain text, not become a chip.
const FILTER_KEYS = [
	'in',
	'type',
	'is',
	'label',
	'has',
	'saved',
	'site',
	'progress',
	'reading-time',
	'no',
	'sort',
];

const isFilterToken = (token: string) => {
	const key = token.startsWith('-') ? token.slice(1).split(':')[0] : token.split(':')[0];
	return token.includes(':') && FILTER_KEYS.includes(key ?? '');
};

// Only filters the backend really supports.
const SUGGESTIONS = [
	{ value: 'in:inbox', hint: 'Inbox' },
	{ value: 'in:archive', hint: 'Archived' },
	{ value: 'in:trash', hint: 'Trash' },
	{ value: 'type:article', hint: 'Articles' },
	{ value: 'type:newsletter', hint: 'Newsletters' },
	{ value: 'type:highlight', hint: 'Highlights' },
	{ value: 'is:unread', hint: 'Unread' },
	{ value: 'is:read', hint: 'Read' },
	{ value: 'has:highlights', hint: 'With highlights' },
	{ value: 'no:labels', hint: 'Unlabelled' },
];

// These can only hold one value, so picking a new one replaces the old chip.
const SINGLE_VALUE_KEYS = ['in', 'type', 'is'];

// Splits on spaces but keeps quoted values (label:"Getting Started") together.
const tokenize = (q: string) => q.match(/(?:[^\s"]+|"[^"]*"?)+/g) ?? [];

function splitQuery(q: string) {
	const tokens = tokenize(q);
	const chips = tokens.filter(isFilterToken);
	const freeText = tokens.filter((token) => !isFilterToken(token)).join(' ');
	return { chips, freeText };
}

const buildQuery = (chips: string[], freeText: string) =>
	[...chips, freeText.trim()].filter(Boolean).join(' ');

function addChip(chips: string[], chip: string) {
	const key = chip.split(':')[0] ?? '';
	const kept = chips.filter(
		(c) => c !== chip && !(SINGLE_VALUE_KEYS.includes(key) && c.startsWith(`${key}:`)),
	);
	return [...kept, chip];
}

export function AppSearch() {
	const navigate = useNavigate();
	const search = useSearch({ from: Route.id });
	const [chips, setChips] = useState(() => splitQuery(search.q ?? '').chips);
	const [freeText, setFreeText] = useState(() => splitQuery(search.q ?? '').freeText);
	const timer = useRef<number>(undefined);
	const combobox = useCombobox({
		onDropdownClose: () => combobox.resetSelectedOption(),
	});
	const { data: labelsData } = useQuery(LABELS);

	// Our own search arriving in the URL. The field is already ahead of it, so leave it alone.
	const [committedQ, setCommittedQ] = useState<string>();
	const [prevQ, setPrevQ] = useState(search.q);
	if (search.q !== prevQ) {
		setPrevQ(search.q);
		setCommittedQ(undefined);
		if (search.q !== committedQ) {
			const next = splitQuery(search.q ?? '');
			setChips(next.chips);
			setFreeText(next.freeText);
		}
	}

	useEffect(() => () => window.clearTimeout(timer.current), []);

	const commitQuery = (nextChips: string[], nextFreeText: string) => {
		window.clearTimeout(timer.current);
		const q = buildQuery(nextChips, nextFreeText);
		setCommittedQ(q);
		void navigate({
			to: '.',
			search: (prev) => ({ ...prev, q }),
			replace: true,
		});
	};

	const commitChip = (chip: string, rest: string) => {
		const nextChips = addChip(chips, chip);
		setChips(nextChips);
		setFreeText(rest);
		commitQuery(nextChips, rest);
		combobox.closeDropdown();
	};

	const words = tokenize(freeText);
	const lastWord = freeText.endsWith(' ') ? '' : (words.at(-1) ?? '');
	const withoutLastWord = (lastWord ? words.slice(0, -1) : words).join(' ');

	const allSuggestions = [
		...SUGGESTIONS,
		...(labelsData?.labels ?? []).map((label) => ({
			value: formatLabelForQuery(label.name),
			hint: 'Label',
		})),
	];
	const needle = lastWord.toLowerCase();
	const suggestions = allSuggestions
		.filter(
			({ value, hint }) =>
				!chips.includes(value) &&
				(value.toLowerCase().includes(needle) || hint.toLowerCase().startsWith(needle)),
		)
		.slice(0, 12);

	const handleChange = (value: string) => {
		setFreeText(value);
		combobox.openDropdown();
		combobox.resetSelectedOption();
		window.clearTimeout(timer.current);

		// A half-typed filter waits for Space or Enter instead of searching for itself.
		if (!tokenize(value).some(isFilterToken)) {
			timer.current = window.setTimeout(() => commitQuery(chips, value), 750);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter' && combobox.getSelectedOptionIndex() !== -1) {
			return; // the highlighted suggestion handles it
		}

		if ((e.key === ' ' || e.key === 'Enter') && isFilterToken(lastWord)) {
			const quotes = lastWord.split('"').length - 1;
			if (quotes % 2 === 0) {
				e.preventDefault();
				commitChip(lastWord, withoutLastWord);
				return;
			}
		}

		if (e.key === 'Enter') {
			commitQuery(chips, freeText);
			combobox.closeDropdown();
		}

		if (e.key === 'Backspace' && freeText === '' && chips.length > 0) {
			const nextChips = chips.slice(0, -1);
			setChips(nextChips);
			commitQuery(nextChips, '');
		}
	};

	const removeChip = (chip: string) => {
		const nextChips = chips.filter((c) => c !== chip);
		setChips(nextChips);
		commitQuery(nextChips, freeText);
	};

	return (
		<Combobox
			store={combobox}
			onOptionSubmit={(value) => commitChip(value, withoutLastWord)}
			classNames={{ dropdown: menuClassNames.dropdown, option: menuClassNames.item }}
			offset={6}
		>
			<Combobox.DropdownTarget>
				<PillsInput
					leftSection={<IconSearch size={17} />}
					leftSectionWidth={41}
					rightSection={
						freeText || chips.length ? (
							<Tooltip label="Save search">
								<ActionIcon
									variant="subtle"
									aria-label="Save search"
									onClick={() =>
										modals.openCreateSavedQueryModal({
											query: buildQuery(chips, freeText),
										})
									}
								>
									<IconDeviceFloppy size={18} />
								</ActionIcon>
							</Tooltip>
						) : undefined
					}
					classNames={{ input: classes.input, section: classes.section }}
					onClick={() => combobox.openDropdown()}
					flex="1"
					miw={0}
				>
					<Pill.Group className={classes.pills} style={{ flex: 1, minWidth: 0 }}>
						{chips.map((chip) => (
							<Pill
								key={chip}
								withRemoveButton
								onRemove={() => removeChip(chip)}
								classNames={{ root: classes.chip, label: classes.chipLabel }}
							>
								{chip}
							</Pill>
						))}

						<Combobox.EventsTarget>
							<PillsInput.Field
								className={classes.field}
								value={freeText}
								maxLength={500}
								aria-label="Search"
								placeholder={chips.length ? '' : 'Search or filter…'}
								onFocus={() => combobox.openDropdown()}
								onBlur={() => combobox.closeDropdown()}
								onChange={(e) => handleChange(e.currentTarget.value)}
								onKeyDown={handleKeyDown}
							/>
						</Combobox.EventsTarget>
					</Pill.Group>
				</PillsInput>
			</Combobox.DropdownTarget>

			<Combobox.Dropdown hidden={suggestions.length === 0}>
				<Combobox.Options mah={300} style={{ overflowY: 'auto' }}>
					{suggestions.map(({ value, hint }) => (
						<Combobox.Option key={value} value={value}>
							<span className={classes.option}>
								{value}
								<span className={menuClasses.count}>{hint}</span>
							</span>
						</Combobox.Option>
					))}
				</Combobox.Options>
			</Combobox.Dropdown>
		</Combobox>
	);
}
