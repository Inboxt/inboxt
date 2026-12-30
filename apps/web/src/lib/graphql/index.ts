import { gql } from './generated';

export * from './generated';
export * from './generated/graphql.ts';

/*----------  Fragments  ----------*/
export const USER_FRAGMENT = gql(`
	fragment UserFragment on User {
		id
		createdAt
		emailAddress
		isEmailVerified
		username
		pendingEmailAddress
		labelsCount
		inboundEmailAddressesCount
	}
`);

export const SAVED_ITEM_FRAGMENT = gql(`
	fragment SavedItemFragment on SavedItem {
		id
		createdAt
		title
		originalUrl
		sourceDomain
		description
		leadImage
		wordCount
		author
		type
		status
		readingProgress
		readAt
		isReadManual
	}
`);

export const SAVED_ITEM_LABEL_FRAGMENT = gql(`
	fragment SavedItemLabelFragment on Label {
		createdAt
		id
		name
		color
		order
	}
`);

export const SAVED_ITEM_LABELS_FRAGMENT = gql(`
	fragment SavedItemLabelsFragment on SavedItem {
		id
		labels {
			id
			...SavedItemLabelFragment
		}
	}
`);

export const NEWSLETTER_FRAGMENT = gql(`
	fragment NewsletterFragment on Newsletter {
		contentHtml
		contentText
		subscription {
			id
			createdAt
			name
			status
			lastReceivedAt
			unsubscribeUrl
			unsubscribeAttemptedAt
		}
	}
`);

export const HIGHLIGHT_FRAGMENT = gql(`
	fragment HighlightFragment on Highlight {
		id
		createdAt
		savedItemTitle
		savedItemOriginalUrl
		savedItem {
        	id
            createdAt
        }
		segments {
			id
			xpath
			beforeText
			startOffset
			endOffset
			afterText
			text
		}
	}
`);

export const ENTRY_FRAGMENT = gql(`
	fragment EntryFragment on Entry {
		__typename
		... on SavedItem {
			...SavedItemFragment
			labels {
				...SavedItemLabelFragment
			}
		}
		... on Highlight {
			...HighlightFragment
		}
	}
`);

export const API_TOKEN_FRAGMENT = gql(`
    fragment ApiTokenFragment on ApiToken {
    	id
    	createdAt
    	lastUsedAt
    	name
    	expiresAt
    }
`);

export const SAVED_QUERY_FRAGMENT = gql(`
	fragment SavedQueryFragment on SavedQuery {
		id
		createdAt
		name
		query
		order
	}
`);

/*----------  Queries  ----------*/
export const ACTIVE_USER = gql(`
	query me {
		me {
			id
			...UserFragment
		}
	}
`);

export const GET_USER_STATS = gql(`
	query getUserStats {
		me {
			id
			stats {
				itemsReadCountAllTime
				itemsReadCountMonth
				itemsReadCountWeek
				estimatedReadingTimeCompleted
				wordsReadCount
				unreadCount
				readCount
				averageArticleLength
				averageTimeToFinish
			}
		}
	}
`);

export const LABELS = gql(`
	query labels {
		labels {
			id
			...SavedItemLabelFragment
		}
	}
`);

export const LABEL_COUNTS = gql(`
	query labelCounts {
		labels {
			id
			itemCount
		}
	}
`);

export const SAVED_ITEM = gql(`
	query savedItem($query: GetSavedItemInput!) {
		savedItem(query: $query) {
			id
			...SavedItemFragment
			labels {
				id
				...SavedItemLabelFragment
			}
			article {
				contentHtml
				contentText
			}
			newsletter {
				...NewsletterFragment
			}
			highlights {
				...HighlightFragment
			}
		}
	}
`);

export const INBOUND_EMAIL_ADDRESSES = gql(`
	query inboundEmailAddresses {
		inboundEmailAddresses {
			id
			createdAt
			fullAddress
			subscriptions {
				id
				createdAt
				name
				status
				lastReceivedAt
				unsubscribeUrl
				unsubscribeAttemptedAt
			}
		}
	}
`);

export const ENTRIES = gql(`
	query entries($query: GetEntriesInput!) {
		entries(query: $query) {
			edges {
				node {
					...EntryFragment
				}
				cursor
			}
			pageInfo {
				hasNextPage
				endCursor
			}
			totalCount
		}
	}
`);

export const NAV_COUNTS = gql(`
	query navCounts(
		$inboxQuery: GetEntriesInput!
		$newslettersQuery: GetEntriesInput!
		$highlightsQuery: GetEntriesInput!
	) {
		inbox: entries(query: $inboxQuery) {
			totalCount
		}
		newsletters: entries(query: $newslettersQuery) {
			totalCount
		}
		highlights: entries(query: $highlightsQuery) {
			totalCount
		}
	}
`);

export const API_TOKENS = gql(`
    query apiTokens { 
    	apiTokens {
    		...ApiTokenFragment
    	}
    }
`);

export const SAVED_QUERIES = gql(`
	query savedQueries {
		savedQueries {
			...SavedQueryFragment
		}
	}
`);

/*----------  Mutations  ----------*/
export const SIGN_IN = gql(`
	mutation signIn($data: SignInInput!) {
		signIn(data: $data) {
			success
		}
	}
`);

export const SIGN_OUT = gql(`
	mutation signOut {
		signOut {
			success
		}
	}
`);

export const CREATE_ACCOUNT = gql(`
	mutation createAccount($data: CreateAccountInput!) {
		createAccount(data: $data) {
			success
		}
	}
`);

export const VERIFY_EMAIL = gql(`
	mutation verifyEmail($data: VerifyEmailInput!) {
		verifyEmail(data: $data) {
			success
		}
	}
`);

export const RESEND_VERIFICATION_EMAIL = gql(`
	mutation resendVerificationEmail {
		resendVerificationEmail {
			success
		}
	}
`);

export const REQUEST_PASSWORD_RECOVERY = gql(`
	mutation requestPasswordRecovery($data: RequestPasswordRecoveryInput!) {
		requestPasswordRecovery(data: $data) {
			success
		}
	}
`);

export const RESET_PASSWORD = gql(`
	mutation resetPassword($data: ResetPasswordInput!) {
		resetPassword(data: $data) {
			success
		}
	}
`);

export const UPDATE_ACCOUNT = gql(`
	mutation updateAccount($data: UpdateAccountInput!) {
		updateAccount(data: $data) {
			...UserFragment
		}
	}
`);

export const DELETE_ACCOUNT = gql(`
	mutation deleteAccount($data: DeleteAccountInput!) {
		deleteAccount(data: $data) {
			success
		}
	}
`);

export const UPDATE_SAVED_ITEMS_READ_STATUS = gql(`
	mutation updateSavedItemsReadStatus($data: UpdateSavedItemsReadStatusInput!) {
		updateSavedItemsReadStatus(data: $data) {
			...SavedItemFragment
		}
	}
`);

export const SET_SAVED_ITEM_LABELS = gql(`
	mutation setSavedItemLabels($data: SetSavedItemLabelsInput!) {
		setSavedItemLabels(data: $data) {
			...SavedItemLabelsFragment
		}
	}
`);

export const UPDATE_SAVED_ITEMS_STATUS = gql(`
	mutation updateSavedItemsStatus($data: UpdateSavedItemsStatusInput!) {
		updateSavedItemsStatus(data: $data) {
			...SavedItemFragment
		}
	}
`);

export const UPDATE_SAVED_ITEM_METADATA = gql(`
	mutation updateSavedItemMetadata($data: UpdateSavedItemMetadataInput!) {
		updateSavedItemMetadata(data: $data) {
			...SavedItemFragment
			labels {
				...SavedItemLabelFragment
			}
		}
	}
`);

export const UPDATE_READING_PROGRESS = gql(`
	mutation updateReadingProgress($data: UpdateReadingProgressInput!) {
		updateReadingProgress(data: $data) {
			...SavedItemFragment
		}
	}
`);

export const PERMANENTLY_DELETE_SAVED_ITEMS = gql(`
	mutation permanentlyDeleteSavedItems($data: PermanentlyDeleteSavedItemsInput!) {
		permanentlyDeleteSavedItems(data: $data) {
			success
		}
	}
`);

export const EMPTY_TRASH = gql(`
	mutation emptyTrash {
		emptyTrash {
			success
			count
		}
	}
`);

export const CREATE_LABEL = gql(`
	mutation createLabel($data: CreateLabelInput!) {
		createLabel(data: $data) {
			...SavedItemLabelFragment
		}
	}
`);

export const UPDATE_LABEL = gql(`
	mutation updateLabel($data: UpdateLabelInput!) {
		updateLabel(data: $data) {
			...SavedItemLabelFragment
		}
	}
`);

export const DELETE_LABEL = gql(`
	mutation deleteLabel($data: DeleteLabelInput!) {
		deleteLabel(data: $data) {
			success
		}
	}
`);

export const REORDER_LABELS = gql(`
	mutation reorderLabels($data: ReorderLabelsInput!) {
		reorderLabels(data: $data) {
			...SavedItemLabelFragment
		}
	}
`);

export const CREATE_INBOUND_EMAIL_ADDRESS = gql(`
	mutation createInboundEmailAddress {
		createInboundEmailAddress {
			id
			fullAddress
		}
	}
`);

export const DELETE_INBOUND_EMAIL_ADDRESS = gql(`
	mutation deleteInboundEmailAddress($data: DeleteInboundEmailAddressInput!) {
		deleteInboundEmailAddress(data: $data) {
			success
		}
	}
`);

export const UPDATE_NEWSLETTER_SUBSCRIPTION_STATUS = gql(`
	mutation updateNewsletterSubscriptionStatus($data: UpdateNewsletterSubscriptionStatusInput!) {
		updateNewsletterSubscriptionStatus(data: $data) {
			success
		}
	}
`);

export const CREATE_HIGHLIGHT = gql(`
	mutation createHighlight($data: CreateHighlightInput!) {
		createHighlight(data: $data) {
			id
		}
	}
`);

export const DELETE_HIGHLIGHTS = gql(`
	mutation DeleteHighlights($data: DeleteHighlightsInput!) {
		deleteHighlights(data: $data) {
			success
		}
	}
`);

export const REQUEST_EXPORT = gql(`
	mutation requestExport($data: RequestExportInput!) {
		requestExport(data: $data)
	}
`);

export const CREATE_API_TOKEN = gql(`
    mutation createApiToken($data: CreateApiTokenInput!) {
    	createApiToken(data: $data) {
    		token {
    			...ApiTokenFragment
    		}
    		secret
    	}
    }
`);

export const DELETE_API_TOKEN = gql(`
	mutation deleteApiToken($data: DeleteApiTokenInput!) {
		deleteApiToken(data: $data) {
			success
		}
	}
`);

export const ADD_ARTICLE_FROM_URL = gql(`
	mutation addArticleFromUrl($data: AddArticleFromUrlInput!) {
		addArticleFromUrl(data: $data) {
			success
		}
	}
`);

export const ADD_ARTICLE_FROM_HTML_SNAPSHOT = gql(`
	mutation addArticleFromHtmlSnapshot($data: AddArticleFromHtmlSnapshotInput!) {
		addArticleFromHtmlSnapshot(data: $data)
	}
`);

export const CREATE_SAVED_QUERY = gql(`
	mutation createSavedQuery($data: CreateSavedQueryInput!) {
		createSavedQuery(data: $data) {
			...SavedQueryFragment
		}
	}
`);

export const UPDATE_SAVED_QUERY = gql(`
	mutation updateSavedQuery($data: UpdateSavedQueryInput!) {
		updateSavedQuery(data: $data) {
			...SavedQueryFragment
		}
	}
`);

export const REORDER_SAVED_QUERIES = gql(`
	mutation reorderSavedQueries($data: ReorderSavedQueriesInput!) {
		reorderSavedQueries(data: $data) {
			...SavedQueryFragment
		}
	}
`);

export const DELETE_SAVED_QUERY = gql(`
	mutation deleteSavedQuery($data: DeleteSavedQueryInput!) {
		deleteSavedQuery(data: $data) {
			success
		}
	}
`);
