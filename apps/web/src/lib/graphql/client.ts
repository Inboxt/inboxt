import { ApolloClient, ApolloLink, InMemoryCache, HttpLink } from '@apollo/client';
import { RetryLink } from '@apollo/client/link/retry';

// Retries network errors (e.g. a dead connection right after resuming from background on mobile).
const retryLink = new RetryLink({
	delay: {
		initial: 300,
		max: 5000,
		jitter: true,
	},
	attempts: {
		max: 4,
		retryIf: (error) => !!error,
	},
});

export const client = new ApolloClient({
	cache: new InMemoryCache({
		possibleTypes: {
			Entry: ['SavedItem', 'Highlight'],
		},
		typePolicies: {
			Query: {
				fields: {
					entries: {
						keyArgs: ['query', ['q', 'sort', ['field', 'direction']]],
						merge(existing, incoming, { args }) {
							if (!args?.query?.after) {
								const incomingEdges: any[] = incoming.edges ?? [];

								// Nothing to preserve. Spread, as a counts-only query has no edges or
								// pageInfo and would otherwise drop the ones already stored.
								if (!existing?.edges?.length) {
									return { ...existing, ...incoming };
								}

								// Don't let a flaky background refetch wipe a populated list with an empty page 1.
								if (!incomingEdges.length) {
									return { ...existing, totalCount: incoming.totalCount };
								}

								// Cursors present in the new page-1 response.
								const incomingCursors = new Set(
									incomingEdges.map((e: any) => e.cursor),
								);

								// Keep the pages after the fresh one, so the list doesn't shrink. They
								// start where it ends; anything missing before that no longer belongs.
								// If its last row isn't cached the lists don't line up: start over.
								const lastCursor = incomingEdges.at(-1).cursor;
								const lastIndex = (existing.edges as any[]).findIndex(
									(e) => e.cursor === lastCursor,
								);
								if (lastIndex === -1) {
									return incoming;
								}

								const trailingEdges = (existing.edges as any[])
									.slice(lastIndex + 1)
									.filter((e) => !incomingCursors.has(e.cursor));

								return {
									// Keeps totalCount: without it the cached view reads as incomplete.
									...incoming,
									__typename: incoming.__typename ?? 'EntryConnection',
									edges: [...incomingEdges, ...trailingEdges],
									// With later pages kept, theirs says whether there are more.
									pageInfo:
										trailingEdges.length > 0
											? existing.pageInfo
											: incoming.pageInfo,
								};
							}

							// Cursor-based fetch (page 2+) — deduplicate and append.
							const existingEdges = existing?.edges ?? [];
							const seen = new Set(existingEdges.map((e: any) => e.cursor));
							const mergedEdges = [...existingEdges];

							for (const edge of incoming.edges ?? []) {
								if (!seen.has(edge.cursor)) {
									seen.add(edge.cursor);
									mergedEdges.push(edge);
								}
							}

							return {
								...incoming,
								__typename: incoming.__typename ?? 'EntryConnection',
								edges: mergedEdges,
								pageInfo: incoming.pageInfo,
							};
						},
					},
				},
			},
		},
	}),

	devtools: {
		enabled: false,
	},

	link: ApolloLink.from([
		retryLink,
		new HttpLink({
			uri: '/api/graphql',
			credentials: 'include',
		}),
	]),
});
