import { Box, Text } from '@mantine/core';
import dayjs from 'dayjs';

import { SettingsGroup, SettingsRow } from '~components/SettingsGroup';
import { InboundEmailAddress, NewsletterSubscriptionStatus } from '~lib/graphql';

import { EmailActions } from './EmailActions';
import { SubscriptionList } from './SubscriptionList';

type EmailCardProps = {
	email: InboundEmailAddress;
};

export const EmailCard = ({ email }: EmailCardProps) => {
	const activeSubscriptions = (email.subscriptions ?? []).filter(
		(sub) => sub.status === NewsletterSubscriptionStatus.Active,
	);

	const unsubscribedSubscriptions = (email.subscriptions ?? []).filter(
		(sub) => sub.status === NewsletterSubscriptionStatus.Unsubscribed,
	);

	return (
		<SettingsGroup>
			<SettingsRow
				title={
					<Text ff="monospace" fz={13} lh={1.5} style={{ wordBreak: 'break-all' }}>
						{email.fullAddress}
					</Text>
				}
				description={`Created ${dayjs(email.createdAt).format('MMM D, YYYY')}`}
				action={
					<Box visibleFrom="xs">
						<EmailActions email={email} />
					</Box>
				}
			/>

			<Box hiddenFrom="xs" px={14} py={10}>
				<EmailActions email={email} />
			</Box>

			{activeSubscriptions.length > 0 && (
				<Box px={14} py={10}>
					<SubscriptionList
						emailId={email.id}
						type="active"
						subscriptions={activeSubscriptions}
						maxVisible={1}
					/>
				</Box>
			)}

			{unsubscribedSubscriptions.length > 0 && (
				<Box px={14} py={10}>
					<SubscriptionList
						emailId={email.id}
						type="unsubscribed"
						subscriptions={unsubscribedSubscriptions}
						maxVisible={1}
					/>
				</Box>
			)}
		</SettingsGroup>
	);
};
