/**
 * Which recorded decks are the same deck. Importing any one version fetches its whole upgrade
 * chain, so two chains are the same deck when they share a version: the version's ArkhamDB or
 * arkham.build id together with its investigator, since ArkhamDB numbers published decklists and
 * private decks separately. An investigator recorded without a deck has no versions and matches
 * nothing; it can only be offered as "the same investigator".
 */
import { canonInvestigator, deckFrontCode } from '$lib/campaign/decks/card-identity';

import {
	allRecords,
	type DatabaseDocument,
	type DeckInvestigator,
	type DeckVersion,
	type FreeDeckRecord
} from './document';

export interface DeckChain {
	investigator: DeckInvestigator;
	/** Every version, including any a standalone keeps out of the record. */
	versions: readonly DeckVersion[];
	/** Who played it, when known: only their entries can be the same play. */
	ownerCode?: string | null;
	/** Without an owner, who could have played it (a campaign's players): only their entries and
	 *  those of no player can be the same play. */
	players?: ReadonlySet<string>;
}

/** One key per version with a readable id. */
export function chainKeys(versions: readonly DeckVersion[]): Set<string> {
	const keys = new Set<string>();
	for (const v of versions) {
		let deck: { id?: unknown; investigator_code?: unknown };
		try {
			deck = JSON.parse(v.ahdbJson) as typeof deck;
		} catch {
			continue;
		}
		const id = deck?.id;
		if (typeof id === 'number' || (typeof id === 'string' && id !== '')) {
			keys.add(`${String(deck.investigator_code ?? '')}:${id}`);
		}
	}
	return keys;
}

function overlaps(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
	for (const k of a) if (b.has(k)) return true;
	return false;
}

/** The investigator a deck counts under, every printing and parallel folded together. */
function investigatorOf(inv: DeckInvestigator): string {
	return canonInvestigator(deckFrontCode(inv));
}

/** Free decks that may be the same play as a deck being added to a campaign. */
export interface FreeDeckMatches {
	/** Free decks sharing a version with it: the same deck. */
	same: FreeDeckRecord[];
	/** Free entries of the same investigator without a deck: maybe the same play, maybe not. */
	sameInvestigator: FreeDeckRecord[];
}

/** For each chain being added to a campaign, the free decks it may replace. */
export function freeDeckMatches(
	doc: DatabaseDocument,
	chains: readonly DeckChain[]
): FreeDeckMatches[] {
	const free = doc.freeDecks.map((d) => ({
		deck: d,
		keys: chainKeys(d.versions),
		investigator: investigatorOf(d.investigator)
	}));
	return chains.map((chain) => {
		const keys = chainKeys(chain.versions);
		const investigator = investigatorOf(chain.investigator);
		return {
			same: free.filter((f) => overlaps(keys, f.keys)).map((f) => f.deck),
			sameInvestigator: free
				.filter(
					(f) =>
						f.deck.versions.length === 0 &&
						f.investigator === investigator &&
						(chain.ownerCode
							? f.deck.ownerCode === chain.ownerCode
							: !chain.players || f.deck.ownerCode === null || chain.players.has(f.deck.ownerCode))
				)
				.map((f) => f.deck)
		};
	});
}

/**
 * The owner each chain takes over from the free decks it replaces: the same deck's owner first,
 * else a replaced entry of its investigator. Each replaced free deck lends its owner once.
 */
export function inheritedOwners(
	matches: readonly FreeDeckMatches[],
	replaced: ReadonlySet<string>
): (string | null)[] {
	const lent = new Set<string>();
	return matches.map((m) => {
		const from =
			m.same.find((d) => replaced.has(d.id) && !lent.has(d.id)) ??
			m.sameInvestigator.find((d) => replaced.has(d.id) && !lent.has(d.id));
		if (!from) return null;
		lent.add(from.id);
		return from.ownerCode;
	});
}

/** Whether any chain has a free deck it may replace. */
export function hasFreeDeckMatch(matches: readonly FreeDeckMatches[]): boolean {
	return matches.some((m) => m.same.length > 0 || m.sameInvestigator.length > 0);
}

/** What a free import keeps, and why it left the rest out. */
export interface FreeImportSort<T> {
	keep: T[];
	/** Already recorded in a campaign or standalone. */
	inCampaign: number;
	/** Already a free deck. */
	alreadyFree: number;
	/** The same deck as an earlier line of the same import. */
	repeated: number;
}

/** Leave out the chains that are already recorded, and repeats within the import. */
export function sortFreeImport<T extends DeckChain>(
	doc: DatabaseDocument,
	chains: readonly T[]
): FreeImportSort<T> {
	const recorded = new Set<string>();
	for (const r of allRecords(doc))
		for (const d of r.decks) for (const k of chainKeys(d.versions)) recorded.add(k);
	const free = new Set<string>();
	for (const d of doc.freeDecks) for (const k of chainKeys(d.versions)) free.add(k);

	const out: FreeImportSort<T> = { keep: [], inCampaign: 0, alreadyFree: 0, repeated: 0 };
	const taken = new Set<string>();
	for (const chain of chains) {
		const keys = chainKeys(chain.versions);
		if (overlaps(keys, recorded)) out.inCampaign++;
		else if (overlaps(keys, free)) out.alreadyFree++;
		else if (overlaps(keys, taken)) out.repeated++;
		else {
			out.keep.push(chain);
			for (const k of keys) taken.add(k);
		}
	}
	return out;
}
