import { useQuery } from '@apollo/client/react';
import { Box, Loader, Stack, Text } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';

import { SettingsGroup, SettingsRow } from '~components/SettingsGroup';
import { GET_USER_STATS } from '~lib/graphql';

const Stat = ({
	label,
	value,
	description,
}: {
	label: string;
	value: string | number;
	description: string;
}) => (
	<SettingsRow title={label} description={description} action={<Text fw={700}>{value}</Text>} />
);

export const StatsModal = ({ id: _id, context: _context }: ContextModalProps) => {
	const { data, loading } = useQuery(GET_USER_STATS);

	if (loading) {
		return (
			<Box p="xl" style={{ display: 'flex', justifyContent: 'center' }}>
				<Loader />
			</Box>
		);
	}

	const stats = data?.me?.stats;

	if (!stats) {
		return <Text>Failed to load stats.</Text>;
	}

	return (
		<Stack gap="lg">
			<SettingsGroup title="Items read">
				<Stat
					label="All time"
					value={stats.itemsReadCountAllTime}
					description="Total items read"
				/>

				<Stat
					label="This week"
					value={stats.itemsReadCountWeek}
					description="Items read this week"
				/>

				<Stat
					label="This month"
					value={stats.itemsReadCountMonth}
					description="Items read this month"
				/>
			</SettingsGroup>

			<SettingsGroup title="Habits">
				<Stat
					label="Time read"
					value={`~${Math.floor(stats.estimatedReadingTimeCompleted / 60)}h ${Math.round(
						stats.estimatedReadingTimeCompleted % 60,
					)}m`}
					description={`${stats.wordsReadCount.toLocaleString()} words read`}
				/>

				<Stat
					label="Unread vs read"
					value={`${stats.unreadCount} / ${stats.readCount}`}
					description="Current backlog vs total read"
				/>
				<Stat
					label="Average article length"
					value={`${Math.round(stats.averageArticleLength)} words`}
					description={`~${Math.round(stats.averageArticleLength / 240)} min per article`}
				/>

				<Stat
					label="Average time to finish"
					value={
						stats.averageTimeToFinish
							? `${stats.averageTimeToFinish.toFixed(1)} days`
							: 'N/A'
					}
					description="Average time from saving to reading"
				/>
			</SettingsGroup>

			<Text size="xs" c="dimmed" ta="center">
				Stats reflect items automatically completed in the reader or manually marked as
				read. Moving items directly to archive or trash does not count toward reading stats.
			</Text>
		</Stack>
	);
};
