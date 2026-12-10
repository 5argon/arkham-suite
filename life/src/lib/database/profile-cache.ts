/**
 * The in-memory precompute cache: each profile subject's payload in three segments (meta, logs,
 * cards), each rebuilt only when the signature of its inputs changes. Never saved — stripped
 * before IndexedDB and file export, rebuilt after load.
 */
import type { CardCode } from '@5argon/arkham-kohaku';
import type { CustomizableScan } from '$lib/campaign/decks/insight-scan';
import type { CardsSegment, LogsSegment, MetaSegment } from '$lib/profile/profile-types';

/** Bump when a builder's output changes, so a running session drops segments built by older code. */
export const CACHE_VERSION = 36;

/** The cache key for the account-wide profile. */
export const ACCOUNT_SUBJECT = '__account__';

export interface CachedSegment<T> {
	sig: string;
	data: T;
}

/** The cards segment as the deck scan leaves it: customizable unlocks are not ordered yet, since
 *  their dates belong to the meta segment. */
export type CardsScan = Omit<CardsSegment, 'customizableUsage'> & {
	customizableUsage: Record<CardCode, CustomizableScan>;
};

export interface SubjectCache {
	meta: CachedSegment<MetaSegment>;
	logs: CachedSegment<LogsSegment>;
	cards: CachedSegment<CardsScan>;
}

export interface ProfileCache {
	version: number;
	/** Keyed by {@link ACCOUNT_SUBJECT}, a roster member player code or a play group code. */
	subjects: Record<string, SubjectCache>;
}
