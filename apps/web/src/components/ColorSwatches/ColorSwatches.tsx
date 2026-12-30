import { CheckIcon, ColorSwatch, Group, UnstyledButton } from '@mantine/core';

import { LABEL_DOT_RING, labelColors } from '@inboxt/ui';

type ColorSwatchesProps = {
	value?: string;
	onChange?: (value: string) => void;
};

export const ColorSwatches = ({ value, onChange }: ColorSwatchesProps) => (
	<Group gap={8} role="radiogroup" aria-label="Color">
		{labelColors.map((color) => (
			<UnstyledButton
				key={color}
				role="radio"
				aria-checked={value === color}
				aria-label={color}
				onClick={() => onChange?.(color)}
				display="flex"
			>
				<ColorSwatch color={color} size={24} style={{ boxShadow: LABEL_DOT_RING }}>
					{value === color && <CheckIcon size={10} color="#fff" />}
				</ColorSwatch>
			</UnstyledButton>
		))}
	</Group>
);
