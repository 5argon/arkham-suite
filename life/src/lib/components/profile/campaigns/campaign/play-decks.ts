/** A campaign widget's decks: each `PlayDeckRef` (an investigator in a play, or a deck by id) as the
 *  profile's deck history lists it, for `DeckRows` and the decks modal. */
import { canonInvestigator } from '$lib/campaign/decks/card-identity';
import type { CountedDecks } from '$lib/campaign/decks/deck-views';
import { shows } from '$lib/campaign/profile/profile-settings';
import type { DeckHistoryEntry, ProfilePayload } from '$lib/profile/profile-types';

export interface PlayDeckRef {
	/** The investigator. */
	code: string;
	campaignId?: string | null;
	deckId?: string;
	/** How many, when the deck counts for more than one. */
	count?: number;
}

/** The deck each ref stands for, in order; a ref the profile doesn't list is left out. */
export function playDecks(
	payload: ProfilePayload | null | undefined,
	refs: readonly PlayDeckRef[]
): { ref: PlayDeckRef; deck: DeckHistoryEntry }[] {
	const history = payload?.deckHistory ?? [];
	return refs.flatMap((ref) => {
		const investigator = canonInvestigator(ref.code);
		const deck = ref.deckId
			? history.find((d) => d.id === ref.deckId)
			: history.find((d) => d.campaignId === ref.campaignId && d.investigator === investigator);
		return deck ? [{ ref, deck }] : [];
	});
}

/** `refs` as the decks modal counts them: each deck once, in first-seen order, with `×n` beside
 *  every deck that counts for more than one (its refs' counts summed). */
export function playCountedDecks(
	payload: ProfilePayload | null | undefined,
	refs: readonly PlayDeckRef[]
): CountedDecks {
	const found = playDecks(payload, refs);
	const counts = new Map<string, number>();
	const listed: DeckHistoryEntry[] = [];
	for (const { ref, deck } of found) {
		if (!counts.has(deck.id)) listed.push(deck);
		counts.set(deck.id, (counts.get(deck.id) ?? 0) + (ref.count ?? 1));
	}
	return {
		listed,
		hidden: refs.length - found.length,
		campaigns: !!payload && shows('campaigns', payload.settings),
		...([...counts.values()].some((n) => n > 1)
			? { figure: (d: DeckHistoryEntry) => `×${counts.get(d.id) ?? 1}` }
			: {})
	};
}
