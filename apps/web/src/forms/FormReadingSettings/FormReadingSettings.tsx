import {
	ActionIcon,
	Box,
	Button,
	Divider,
	Group,
	NativeSelect,
	Slider,
	Stack,
	UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
	IconAlignCenter,
	IconAlignLeft,
	IconAlignRight,
	IconChevronDown,
	IconChevronUp,
	IconMinus,
	IconPlus,
} from '@tabler/icons-react';

import {
	MAX_READER_CONTENT_WIDTH,
	MAX_READER_FONT_SIZE,
	MAX_READER_LETTER_SPACING,
	MAX_READER_LINE_HEIGHT,
	MAX_READER_WORD_SPACING,
	MIN_READER_CONTENT_WIDTH,
	MIN_READER_FONT_SIZE,
	MIN_READER_LETTER_SPACING,
	MIN_READER_LINE_HEIGHT,
	MIN_READER_WORD_SPACING,
	READER_CONTENT_WIDTHS,
	READER_DEFAULT_SETTINGS,
	READER_FONT_FAMILIES,
	READER_FONT_WEIGHTS,
	READER_LETTER_SPACING,
	READER_LINE_HEIGHTS,
	READER_WORD_SPACING,
	ReaderContentSettings,
} from '@inboxt/common';

import { READER_FONT_STACKS, useReaderSettings } from '~hooks/useReaderSettings.tsx';

import classes from './FormReadingSettings.module.css';

const FONT_NAMES: Partial<Record<ReaderContentSettings['font'], string>> = {
	'Sans-serif': 'System',
	Serif: 'System serif',
};

const ALIGNMENTS = [
	{ value: 'Left', icon: IconAlignLeft },
	{ value: 'Center', icon: IconAlignCenter },
	{ value: 'Right', icon: IconAlignRight },
] as const;

type SliderRowProps = {
	label: string;
	value?: number;
	display?: string;
	min?: number;
	max?: number;
	step?: number;
	marks?: { value: number }[];
	restrictToMarks?: boolean;
	onChange: (value: number) => void;
};

const SliderRow = ({ label, display, ...slider }: SliderRowProps) => (
	<div>
		<div className={classes.row}>
			<span>{label}</span>
			<span className={classes.heading}>{display}</span>
		</div>
		<Slider size="sm" label={null} aria-label={label} {...slider} />
	</div>
);

export const FormReadingSettings = () => {
	const { contentSettings, setContentSettings } = useReaderSettings();
	const [advanced, { toggle: toggleAdvanced }] = useDisclosure(false);

	const update = <K extends keyof ReaderContentSettings>(
		key: K,
		value: ReaderContentSettings[K],
	) => setContentSettings({ ...contentSettings, [key]: value });

	const stepTextSize = (step: number) =>
		update(
			'textSize',
			Math.min(
				MAX_READER_FONT_SIZE,
				Math.max(MIN_READER_FONT_SIZE, contentSettings.textSize + step),
			),
		);

	return (
		<Stack gap={8}>
			{/* On phones the sheet title already says this. */}
			<Box className={classes.heading} visibleFrom="xs">
				Text
			</Box>

			<div className={classes.row}>
				<span>Size</span>
				<div className={classes.stepper}>
					<ActionIcon
						variant="subtle"
						color="var(--app-text)"
						onClick={() => stepTextSize(-1)}
						aria-label="Smaller text"
					>
						<IconMinus size={16} />
					</ActionIcon>
					<span>{contentSettings.textSize}px</span>
					<ActionIcon
						variant="subtle"
						color="var(--app-text)"
						onClick={() => stepTextSize(1)}
						aria-label="Larger text"
					>
						<IconPlus size={16} />
					</ActionIcon>
				</div>
			</div>

			<div>
				<div className={classes.row}>
					<span id="reader-font-label">Font</span>
				</div>

				<div className={classes.fonts} role="group" aria-labelledby="reader-font-label">
					{READER_FONT_FAMILIES.map((font) => (
						<UnstyledButton
							key={font}
							className={classes.font}
							aria-pressed={contentSettings.font === font}
							onClick={() => update('font', font)}
						>
							<span
								className={classes.sample}
								style={{ fontFamily: READER_FONT_STACKS[font] }}
								aria-hidden
							>
								Aa
							</span>
							<span className={classes.fontName}>{FONT_NAMES[font] ?? font}</span>
						</UnstyledButton>
					))}
				</div>
			</div>

			<label className={classes.row}>
				<span>Weight</span>
				<NativeSelect
					className={classes.control}
					data={READER_FONT_WEIGHTS}
					value={contentSettings.fontWeight}
					onChange={(e) =>
						update(
							'fontWeight',
							e.currentTarget.value as (typeof READER_FONT_WEIGHTS)[number],
						)
					}
				/>
			</label>

			<Divider my={4} color="var(--app-border)" />

			<div className={classes.heading}>Layout</div>

			<Group display="block" visibleFrom="xs">
				<SliderRow
					label="Content width"
					display={`${contentSettings.contentWidth}`}
					value={contentSettings.contentWidth}
					onChange={(value) =>
						update('contentWidth', value as (typeof READER_CONTENT_WIDTHS)[number])
					}
					restrictToMarks
					min={MIN_READER_CONTENT_WIDTH}
					max={MAX_READER_CONTENT_WIDTH}
					marks={READER_CONTENT_WIDTHS.map((v) => ({ value: v }))}
				/>
			</Group>

			<SliderRow
				label="Line height"
				display={contentSettings.lineHeight?.toFixed(2)}
				value={contentSettings.lineHeight}
				onChange={(value) =>
					update('lineHeight', value as (typeof READER_LINE_HEIGHTS)[number])
				}
				min={MIN_READER_LINE_HEIGHT}
				max={MAX_READER_LINE_HEIGHT}
				step={0.05}
				marks={[{ value: READER_DEFAULT_SETTINGS.lineHeight }]}
			/>

			<Divider my={4} color="var(--app-border)" />

			<UnstyledButton
				className={classes.more}
				onClick={toggleAdvanced}
				aria-expanded={advanced}
			>
				Advanced
				{advanced ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
			</UnstyledButton>

			{advanced && (
				<Stack gap={8}>
					<SliderRow
						label="Character spacing"
						display={contentSettings.letterSpacing?.toFixed(2)}
						value={contentSettings.letterSpacing}
						onChange={(value) =>
							update('letterSpacing', value as (typeof READER_LETTER_SPACING)[number])
						}
						min={MIN_READER_LETTER_SPACING}
						max={MAX_READER_LETTER_SPACING}
						step={0.03}
					/>

					<SliderRow
						label="Word spacing"
						display={contentSettings.wordSpacing?.toFixed(2)}
						value={contentSettings.wordSpacing}
						onChange={(value) =>
							update('wordSpacing', value as (typeof READER_WORD_SPACING)[number])
						}
						min={MIN_READER_WORD_SPACING}
						max={MAX_READER_WORD_SPACING}
						step={0.03}
					/>

					<div className={classes.row}>
						<span>Alignment</span>
						<Group gap={4}>
							{ALIGNMENTS.map(({ value, icon: Icon }) => (
								<ActionIcon
									key={value}
									size={32}
									variant={
										contentSettings.alignment === value ? 'light' : 'subtle'
									}
									color={
										contentSettings.alignment === value
											? undefined
											: 'var(--app-text)'
									}
									onClick={() => update('alignment', value)}
									aria-label={`Align ${value.toLowerCase()}`}
									aria-pressed={contentSettings.alignment === value}
								>
									<Icon size={18} stroke={1.75} />
								</ActionIcon>
							))}
						</Group>
					</div>

					<Button
						variant="subtle"
						size="xs"
						ml="auto"
						onClick={() => setContentSettings(READER_DEFAULT_SETTINGS)}
					>
						Reset to defaults
					</Button>
				</Stack>
			)}
		</Stack>
	);
};
