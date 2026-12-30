import { ApolloCache, ApolloClient, Reference } from '@apollo/client';

import { SavedItem, SavedItemStatus } from './generated/graphql';

import { ENTRIES, NAV_COUNTS } from './index';

type CachedEdge = { cursor: string; node?: Reference };
type CachedEntries = { edges?: readonly CachedEdge[]; totalCount?: number };

/** Rows taken out of the cached lists, with their places, so Undo can put them back. */
export type RemovedEntries = Map<string, { index: number; edge: CachedEdge }[]>;

const STATUS_BY_VIEW: Record<string, SavedItemStatus> = {
	inbox: SavedItemStatus.Active,
	archive: SavedItemStatus.Archived,
	trash: SavedItemStatus.Deleted,
};

/** `cache.modify` doesn't pass a field's arguments, only its key: `entries:{"query":{"q":"…"}}`. */
const getListQuery = (storeFieldName: string): string => {
	try {
		return JSON.parse(storeFieldName.slice('entries:'.length))?.query?.q ?? '';
	} catch {
		return '';
	}
};

/** The status a list is limited to; without `in:` it shows every status. */
const getListStatus = (q: string) => {
	const view = [...q.matchAll(/(?:^|\s)in:(\w+)/g)].at(-1)?.[1];
	return view ? STATUS_BY_VIEW[view] : undefined;
};

/** Whether a list only shows read (true) or unread (false) items. */
const getListReadState = (q: string) => {
	const filter = [...q.matchAll(/(?:^|\s)(-?)is:(read|unread)(?=\s|$)/g)].at(-1);
	return filter ? (filter[2] === 'read') !== (filter[1] === '-') : undefined;
};

/** Takes rows out of every cached list `shouldRemove` picks, and lowers the lists' totals. */
export const removeFromEntriesCache = (
	cache: ApolloCache,
	shouldRemove: (id: string, q: string, status?: SavedItemStatus) => boolean,
): RemovedEntries => {
	const removed: RemovedEntries = new Map();

	cache.modify({
		fields: {
			entries(value, { readField, storeFieldName }) {
				const existing = value as CachedEntries | undefined;
				if (!existing?.edges) {
					return existing;
				}

				const q = getListQuery(storeFieldName);
				const gone: { index: number; edge: CachedEdge }[] = [];
				const edges = existing.edges.filter((edge, index) => {
					const id = readField<string>('id', edge.node);
					const status = readField<SavedItemStatus>('status', edge.node);
					if (!id || !shouldRemove(id, q, status)) {
						return true;
					}

					gone.push({ index, edge });
					return false;
				});

				if (gone.length === 0) {
					return existing;
				}

				removed.set(storeFieldName, gone);
				return {
					...existing,
					edges,
					totalCount: Math.max(0, (existing.totalCount ?? 0) - gone.length),
				};
			},
		},
	});

	return removed;
};

/**
 * Puts removed rows back where they were. Refetching isn't enough: it only covers the first page,
 * and the rows may have been further down.
 */
export const restoreToEntriesCache = (cache: ApolloCache, removed: RemovedEntries) => {
	cache.modify({
		fields: {
			entries(value, { storeFieldName }) {
				const existing = value as CachedEntries | undefined;
				const rows = removed.get(storeFieldName);
				if (!rows || !existing?.edges) {
					return existing;
				}

				const edges = [...existing.edges];
				let added = 0;
				for (const { index, edge } of rows) {
					if (!edges.some((e) => e.cursor === edge.cursor)) {
						edges.splice(index, 0, edge);
						added += 1;
					}
				}

				return added === 0
					? existing
					: { ...existing, edges, totalCount: (existing.totalCount ?? 0) + added };
			},
		},
	});
};

export const updateEntriesCacheForStatus = (cache: ApolloCache, updatedItems: SavedItem[]) => {
	const statusById = new Map(updatedItems.map((item) => [item.id, item.status]));

	return removeFromEntriesCache(cache, (id, q) => {
		const status = statusById.get(id);
		const listStatus = getListStatus(q);
		return Boolean(status && listStatus && status !== listStatus);
	});
};

export const updateEntriesCacheForReadStatus = (cache: ApolloCache, updatedItems: SavedItem[]) => {
	const isReadById = new Map(updatedItems.map((item) => [item.id, Boolean(item.readAt)]));

	return removeFromEntriesCache(cache, (id, q) => {
		const isRead = isReadById.get(id);
		const listReadState = getListReadState(q);
		return isRead !== undefined && listReadState !== undefined && isRead !== listReadState;
	});
};

export const removeTrashedFromEntriesCache = (cache: ApolloCache) =>
	removeFromEntriesCache(cache, (_id, _q, status) => status === SavedItemStatus.Deleted);

/** Updates the lists and counts after items were marked as read by reading them. */
export const syncReadItems = (client: ApolloClient, items: SavedItem[]) => {
	updateEntriesCacheForReadStatus(client.cache, items);
	void client.refetchQueries({ include: [ENTRIES, NAV_COUNTS] });
};
