import { Box, Group, Text, Center, VisuallyHidden } from '@mantine/core';
import { useHover, useLocalStorage } from '@mantine/hooks';
import { IconAlignLeft, IconMail, IconPhotoOff } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import dayjs from 'dayjs';

import { LABEL_DOT_RING } from '@inboxt/ui';

import { useContentSelection } from '~context/content-selection';
import { useLongPressSelect } from '~hooks/useLongPressSelect';
import { useScreenQuery } from '~hooks/useScreenQuery';
import { SavedItem, SavedItemType } from '~lib/graphql';

import { ItemsOptions } from '../ItemsOptions';
import { ReaderCheckbox } from '../ReaderCheckbox';

import classes from './ReaderItem.module.css';

type ReaderItemProps = {
	item: SavedItem;
};

const TYPE_ICON = {
	[SavedItemType.Newsletter]: { icon: IconMail, color: 'var(--mantine-color-primary-filled)' },
	[SavedItemType.Article]: { icon: IconAlignLeft, color: 'var(--app-muted)' },
} as const;

export const ReaderItem = ({ item }: ReaderItemProps) => {
	const { hovered, ref } = useHover();
	const { selectedItems, toggleItemSelection, isSelected } = useContentSelection();
	const isBelowMdScreen = useScreenQuery('md', 'below');
	const TypeIcon = TYPE_ICON[item.type].icon;
	const typeIconColor = TYPE_ICON[item.type].color;

	const [display] = useLocalStorage({
		key: 'display',
		defaultValue: 'list',
		serialize: (value) => value || '',
	});

	const selected = isSelected(item.id);
	const longPressHandlers = useLongPressSelect(() => toggleItemSelection(item));

	const createdAt = dayjs(item.createdAt);
	const progress = Math.round((item.readingProgress || 0) * 100);
	const meta = [
		createdAt.format(createdAt.isSame(new Date(), 'year') ? 'MMM D' : 'MMM D, YYYY'),
		`${Math.ceil((item.wordCount || 0) / 240)} min`,
		progress > 0 ? `${progress}% read` : null,
	]
		.filter(Boolean)
		.join(' · ');

	const checkbox = (
		<ReaderCheckbox
			aria-label={`Select ${item.title}`}
			checked={selected}
			onChange={() => toggleItemSelection(item)}
			onClick={(e: React.MouseEvent) => {
				e.preventDefault();
				e.stopPropagation();
			}}
		/>
	);

	return (
		<Link
			to="/r/$id"
			params={{ id: item.id }}
			search={(prev) => prev}
			className={classes.item}
			data-selected={selected || undefined}
			data-read={item.readAt ? true : undefined}
			onClick={(e: React.MouseEvent) => {
				if (selectedItems.length > 0) {
					e.preventDefault();
					toggleItemSelection(item);
				}
			}}
			{...longPressHandlers}
			ref={ref}
		>
			<Group wrap="nowrap" align="flex-start" gap={12} maw="100%">
				{!isBelowMdScreen && <Box className={classes.selectBox}>{checkbox}</Box>}

				{display === 'gallery' && (
					<Box className={classes.leadImageWrapper}>
						{item.leadImage ? (
							<img src={item.leadImage} alt="" className={classes.leadImage} />
						) : (
							<Center className={classes.leadImage}>
								<IconPhotoOff size={36} color="var(--mantine-color-dimmed)" />
							</Center>
						)}
					</Box>
				)}

				<Box flex={1} miw={0}>
					<Box className={classes.meta}>
						<span className={classes.lead}>
							{isBelowMdScreen && selectedItems.length > 0 ? (
								checkbox
							) : (
								<TypeIcon size={14} color={typeIconColor} />
							)}
						</span>
						<span>{meta}</span>
					</Box>

					{!item.readAt && <VisuallyHidden>Unread</VisuallyHidden>}

					<Text lineClamp={2} className={classes.title}>
						{item.title}
					</Text>

					<Text lineClamp={2} className={classes.description}>
						{item.description ? item.description : item.author}
					</Text>

					{Boolean(item.labels?.length || item.sourceDomain) && (
						<Box className={classes.footer}>
							{item.labels?.map(({ id, name, color }) => (
								<span key={id} className={classes.label}>
									<span
										className={classes.labelDot}
										style={{
											backgroundColor: color,
											boxShadow: LABEL_DOT_RING,
										}}
									/>
									{name}
								</span>
							))}

							{item.sourceDomain && (
								<span className={classes.domain}>{item.sourceDomain}</span>
							)}
						</Box>
					)}
				</Box>
			</Group>

			{hovered && !isBelowMdScreen && selectedItems.length === 0 && (
				<Group gap={2} wrap="nowrap" className={classes.actions}>
					<ItemsOptions size="sm" items={[item]} mode="single" />
				</Group>
			)}
		</Link>
	);
};
