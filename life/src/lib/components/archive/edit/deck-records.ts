/** Deck chains as stored on a record ⇄ kohaku decks for display and import. */
import {
	deck as deckUtility,
	linearizeDeck,
	linkedAhdbDeckToDeck,
	type AhdbDeck,
	type CardResolver,
	type Deck,
	type TabooLists,
	type service
} from '@5argon/arkham-kohaku';
import { cardByCode, cardXpByCode } from '$lib/card-data';
import { deckExperience, xpRangeTier, type XpTier } from '$lib/campaign/utils/deck-experience';
import type { DeckInvestigator, DeckRecord, DeckVersion } from '$lib/database/document';

/** Investigator + meta selections of an AhdbDeck. arkhamcards-convert reads decks with it too. */
export function investigatorFromAhdbDeck(deck: AhdbDeck): DeckInvestigator {
	let meta: Record<string, unknown> = {};
	try {
		meta = JSON.parse(deck.meta ?? '{}') as Record<string, unknown>;
	} catch {
		meta = {};
	}
	const str = (k: string) => (typeof meta[k] === 'string' ? (meta[k] as string) : null);
	return {
		investigatorCode: deck.investigator_code,
		alternateFrontCode: str('alternate_front'),
		alternateBackCode: str('alternate_back'),
		factionSelected: str('faction_selected'),
		faction1: str('faction_1'),
		faction2: str('faction_2'),
		optionSelected: str('option_selected'),
		deckSizeSelected:
			typeof meta['deck_size_selected'] === 'number' ? (meta['deck_size_selected'] as number) : null
	};
}

/** The upgrade chain as one kohaku deck (latest version with its history), or null if unreadable. */
export function buildDeckFromVersions(
	versions: DeckVersion[],
	cardResolver: CardResolver,
	tabooLists: TabooLists
): Deck | null {
	if (versions.length === 0) return null;
	try {
		const decks = [...versions]
			.sort((a, b) => a.sequenceIndex - b.sequenceIndex)
			.map((v) => JSON.parse(v.ahdbJson) as AhdbDeck);
		// The chain is the versions' order. A version's own links can be missing (decks converted from
		// ArkhamCards) or point at versions that weren't kept, and a repeated id would loop the chain.
		const ids = new Set<number | string>();
		decks.forEach((d, i) => {
			if (ids.has(d.id)) d.id = `${d.id}-${i}`;
			ids.add(d.id);
		});
		decks.forEach((d, i) => {
			d.previous_deck = decks[i - 1]?.id ?? null;
			d.next_deck = decks[i + 1]?.id ?? null;
		});
		const nodes: service.LinkedAhdbDeck[] = decks.map((deck) => ({ deck }));
		for (let i = 0; i < nodes.length - 1; i++) {
			nodes[i].next = nodes[i + 1];
			nodes[i + 1].previous = nodes[i];
		}
		return linkedAhdbDeckToDeck(nodes[0], cardResolver, tabooLists);
	} catch {
		return null;
	}
}

/** An empty AhdbDeck with the investigator's choices, so one recorded without a deck renders like a
 *  deck. */
function blankDeckJson(investigator: DeckInvestigator): string {
	const { investigatorCode } = investigator;
	const name = cardByCode(investigatorCode)?.name ?? investigatorCode;
	const meta = {
		alternate_front: investigator.alternateFrontCode,
		alternate_back: investigator.alternateBackCode,
		faction_selected: investigator.factionSelected,
		faction_1: investigator.faction1,
		faction_2: investigator.faction2,
		option_selected: investigator.optionSelected,
		deck_size_selected: investigator.deckSizeSelected
	};
	const epoch = '1970-01-01T00:00:00Z';
	const blank: AhdbDeck = {
		id: `deckless-${investigatorCode}`,
		name,
		date_creation: epoch,
		date_update: epoch,
		description_md: '',
		user_id: null,
		investigator_code: investigatorCode,
		investigator_name: name,
		slots: null,
		sideSlots: null,
		ignoreDeckLimitSlots: null,
		version: '0',
		xp: null,
		xp_spent: null,
		xp_adjustment: null,
		exile_string: null,
		taboo_id: 0,
		meta: JSON.stringify(Object.fromEntries(Object.entries(meta).filter(([, v]) => v != null))),
		tags: '',
		previous_deck: null,
		next_deck: null
	};
	return JSON.stringify(blank);
}

/** The deck to show for a recorded deck; a deck-less investigator shows an empty deck. */
export function deckPreview(
	deck: Pick<DeckRecord, 'investigator' | 'versions'>,
	cardResolver: CardResolver,
	tabooLists: TabooLists
): Deck | null {
	const versions = deck.versions.length
		? deck.versions
		: [{ sequenceIndex: 0, ahdbJson: blankDeckJson(deck.investigator) }];
	return buildDeckFromVersions(versions, cardResolver, tabooLists);
}

/** An imported deck's upgrade chain, oldest first. `singleDeck` keeps only the latest version
 *  (a standalone deck has no upgrades); `trimmed` says whether that dropped anything. `chain` is
 *  every version, which tells whether the deck is already recorded. */
export function importedVersions(
	deck: Deck,
	singleDeck: boolean
): {
	investigator: DeckInvestigator;
	versions: DeckVersion[];
	chain: DeckVersion[];
	trimmed: boolean;
} {
	const ahdb = linearizeDeck(deck).map((d) => {
		if (!d.compressedJson) throw new Error('Missing compressedJson on deck version');
		return deckUtility.decompressDeck(d.compressedJson);
	});
	const chain = ahdb.map((v, i) => ({ sequenceIndex: i, ahdbJson: JSON.stringify(v) }));
	const kept = singleDeck ? ahdb.slice(-1) : ahdb;
	return {
		investigator: investigatorFromAhdbDeck(kept[0]),
		versions: singleDeck ? [{ ...chain[chain.length - 1], sequenceIndex: 0 }] : chain,
		chain,
		trimmed: kept.length < ahdb.length
	};
}

/** When a chain was last updated on its deckbuilder: its latest version's `date_update`. */
export function chainUpdatedAt(versions: DeckVersion[]): number | null {
	const latest = [...versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex).at(-1);
	if (!latest) return null;
	try {
		const deck = JSON.parse(latest.ahdbJson) as { date_update?: unknown };
		const ms = typeof deck.date_update === 'string' ? Date.parse(deck.date_update) : NaN;
		return Number.isFinite(ms) ? ms : null;
	} catch {
		return null;
	}
}

/** Higher-level XP in a deck's latest version and its Standalone Mode tier (null tier = over the
 *  cap), or null for a deck-less entry. */
export function standaloneDeckXp(
	versions: DeckVersion[]
): { total: number; tier: XpTier | null } | null {
	const latest = [...versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex).at(-1);
	if (!latest) return null;
	const total = deckExperience(latest.ahdbJson, cardXpByCode());
	return { total, tier: xpRangeTier(total) };
}
