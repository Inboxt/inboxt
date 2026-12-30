import { Box, Group, Text } from '@mantine/core';
import { useHover } from '@mantine/hooks';
import { IconHighlight } from '@tabler/icons-react';
import { useNavigate } from '@tanstack/react-router';
import dayjs from 'dayjs';

import { ItemsOptions } from '~components/ItemsOptions';
import { ReaderCheckbox } from '~components/ReaderCheckbox';
import { useContentSelection } from '~context/content-selection';
import { useLongPressSelect } from '~hooks/useLongPressSelect';
import { useScreenQuery } from '~hooks/useScreenQuery.tsx';
import { Highlight } from '~lib/graphql';

import classes from './HighlightItem.module.css';

type HighlightItemProps = {
	highlight: Highlight;
};

export const HighlightItem = ({ highlight }: HighlightItemProps) => {
	const { hovered, ref } = useHover();
	const navigate = useNavigate();
	const isBelowMdScreen = useScreenQuery('md', 'below');

	const { selectedItems, toggleItemSelection, isSelected } = useContentSelection();
	const selected = isSelected(highlight.id);
	const longPressHandlers = useLongPressSelect(() => toggleItemSelection(highlight));
	const sourceTitle = highlight.savedItemTitle || 'Unknown title';

	const createdAt = dayjs(highlight.createdAt);

	const checkbox = (
		<ReaderCheckbox
			aria-label="Select highlight"
			checked={selected}
			onChange={() => toggleItemSelection(highlight)}
			onClick={(e) => {
				e.stopPropagation();
			}}
		/>
	);

	return (
		<Box
			className={classes.highlight}
			data-selected={selected || undefined}
			onClick={() => {
				if (selectedItems.length > 0) {
					toggleItemSelection(highlight);

					return;
				}

				if (highlight.savedItem?.id) {
					void navigate({
						to: '/r/$id',
						params: { id: highlight.savedItem.id },
						search: (prev) => prev,
					});
				}
			}}
			ref={ref}
			{...longPressHandlers}
		>
			<Group wrap="nowrap" align="flex-start" gap={12}>
				{!isBelowMdScreen && <Box className={classes.selectBox}>{checkbox}</Box>}

				<Box flex={1} miw={0}>
					<Box className={classes.meta}>
						<span className={classes.lead}>
							{isBelowMdScreen && selectedItems.length > 0 ? (
								checkbox
							) : (
								<IconHighlight size={14} />
							)}
						</span>
						<span className={classes.source}>{sourceTitle}</span>
						<span>
							·{' '}
							{createdAt.format(
								createdAt.isSame(new Date(), 'year') ? 'MMM D' : 'MMM D, YYYY',
							)}
						</span>
					</Box>

					<Text lineClamp={20} className={classes.quote}>
						{highlight?.segments
							?.slice()
							.reverse()
							.map((segment, index) => (
								<span key={index}>{segment.text}</span>
							))}
					</Text>
				</Box>
			</Group>

			{hovered && !isBelowMdScreen && selectedItems.length === 0 && (
				<Group gap={2} wrap="nowrap" className={classes.actions}>
					<ItemsOptions size="sm" items={[highlight]} mode="highlights" />
				</Group>
			)}
		</Box>
	);
};
