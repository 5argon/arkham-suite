import { describe, expect, it } from 'vitest';

import {
	chainKeys,
	freeDeckMatches,
	hasFreeDeckMatch,
	inheritedOwners,
	sortFreeImport
} from './deck-identity';
import {
	addDeck,
	addFreeDecks,
	addPlayer,
	createCampaign,
	createEmptyDatabase,
	findFreeDeck,
	freeDecksOf,
	parseDatabaseDocument,
	removeFreeDecks,
	removePlayer,
	updateFreeDeck,
	type DeckVersion
} from './document';

/** A chain of ArkhamDB deck versions with these ids. */
function chain(investigator: string, ...ids: (number | string)[]): DeckVersion[] {
	return ids.map((id, i) => ({
		sequenceIndex: i,
		ahdbJson: JSON.stringify({ id, investigator_code: investigator, slots: {} })
	}));
}

const asChain = (investigator: string, versions: DeckVersion[]) => ({
	investigator: {
		investigatorCode: investigator,
		alternateFrontCode: null,
		alternateBackCode: null,
		factionSelected: null,
		faction1: null,
		faction2: null,
		optionSelected: null,
		deckSizeSelected: null
	},
	versions
});

function seed() {
	const doc = createEmptyDatabase({ name: 'Anna' });
	const bob = addPlayer(doc, { name: 'Bob' });
	return { doc, aUid: doc.owner.uid, bUid: bob.uid };
}

describe('free decks in the document', () => {
	it('a new database has none, and an older stored one gains the list', () => {
		const { doc } = seed();
		expect(doc.freeDecks).toEqual([]);
		const stored = JSON.parse(JSON.stringify(doc)) as Record<string, unknown>;
		delete stored.freeDecks;
		expect(parseDatabaseDocument(stored).freeDecks).toEqual([]);
	});

	it('adds decks and investigator-only plays for a roster member only', () => {
		const { doc, aUid } = seed();
		const added = addFreeDecks(doc, aUid, [
			{ investigator: '01001', versions: chain('01001', 2, 1).reverse() },
			{ investigator: '01002', versions: [], date: 1_700_000_000_000 }
		]);
		expect(added).toHaveLength(2);
		expect(added[0].versions.map((v) => v.sequenceIndex)).toEqual([0, 1]);
		expect(added[0].investigator.investigatorCode).toBe('01001');
		expect(added[0].date).toBeNull();
		expect(added[1].versions).toEqual([]);
		expect(added[1].date).toBe(1_700_000_000_000);

		expect(addFreeDecks(doc, 'ZZZ-2DE-FGH', [{ investigator: '01001', versions: [] }])).toEqual([]);
		expect(doc.freeDecks).toHaveLength(2);
	});

	it('moves a deck only to a roster member, and changes its date', () => {
		const { doc, aUid, bUid } = seed();
		const [deck] = addFreeDecks(doc, aUid, [{ investigator: '01001', versions: [] }]);
		updateFreeDeck(doc, deck.id, { ownerUid: 'ZZZ-2DE-FGH' });
		expect(findFreeDeck(doc, deck.id)?.ownerUid).toBe(aUid);
		updateFreeDeck(doc, deck.id, { ownerUid: bUid, date: 5 });
		expect(findFreeDeck(doc, deck.id)).toMatchObject({ ownerUid: bUid, date: 5 });
		updateFreeDeck(doc, deck.id, { date: null });
		expect(findFreeDeck(doc, deck.id)?.date).toBeNull();
	});

	it('removes decks by id', () => {
		const { doc, aUid } = seed();
		const added = addFreeDecks(doc, aUid, [
			{ investigator: '01001', versions: [] },
			{ investigator: '01002', versions: [] }
		]);
		removeFreeDecks(doc, [added[0].id]);
		expect(doc.freeDecks.map((d) => d.id)).toEqual([added[1].id]);
	});

	it('removing a player takes their free decks with them', () => {
		const { doc, aUid, bUid } = seed();
		addFreeDecks(doc, aUid, [{ investigator: '01001', versions: [] }]);
		addFreeDecks(doc, bUid, [{ investigator: '01002', versions: [] }]);
		removePlayer(doc, bUid);
		expect(freeDecksOf(doc, bUid)).toEqual([]);
		expect(freeDecksOf(doc, aUid)).toHaveLength(1);
	});
});

describe('deck identity', () => {
	it('keys each version by investigator and id; unreadable or id-less versions have none', () => {
		const keys = chainKeys([
			...chain('01001', 10, 'abc'),
			{ sequenceIndex: 2, ahdbJson: '{' },
			{ sequenceIndex: 3, ahdbJson: JSON.stringify({ investigator_code: '01001' }) }
		]);
		expect([...keys]).toEqual(['01001:10', '01001:abc']);
	});

	it('a campaign deck replaces the free deck it shares any version with', () => {
		const { doc, aUid } = seed();
		const [early] = addFreeDecks(doc, aUid, [
			{ investigator: '01001', versions: chain('01001', 1, 2) }
		]);
		addFreeDecks(doc, aUid, [{ investigator: '01001', versions: chain('01001', 7) }]);
		// The campaign's chain is the same deck, upgraded further.
		const [m] = freeDeckMatches(doc, [asChain('01001', chain('01001', 1, 2, 3))]);
		expect(m.same.map((d) => d.id)).toEqual([early.id]);
		expect(m.sameInvestigator).toEqual([]);
	});

	it('the same id under another investigator is another deck', () => {
		const { doc, aUid } = seed();
		addFreeDecks(doc, aUid, [{ investigator: '01001', versions: chain('01001', 1) }]);
		const matches = freeDeckMatches(doc, [asChain('01002', chain('01002', 1))]);
		expect(hasFreeDeckMatch(matches)).toBe(false);
	});

	it('offers deck-less entries of the same investigator, never decklists', () => {
		const { doc, aUid, bUid } = seed();
		const [placeholder] = addFreeDecks(doc, aUid, [{ investigator: '01001', versions: [] }]);
		const [other] = addFreeDecks(doc, bUid, [{ investigator: '01001', versions: [] }]);
		addFreeDecks(doc, aUid, [{ investigator: '01002', versions: [] }]);
		addFreeDecks(doc, aUid, [{ investigator: '01001', versions: chain('01001', 9) }]);
		// An investigator added to a campaign without a deck has no versions.
		const [m] = freeDeckMatches(doc, [asChain('01001', [])]);
		expect(m.same).toEqual([]);
		expect(m.sameInvestigator.map((d) => d.id)).toEqual([placeholder.id, other.id]);
		// A deck whose player is known offers only that player's entries.
		const [owned] = freeDeckMatches(doc, [{ ...asChain('01001', []), ownerUid: bUid }]);
		expect(owned.sameInvestigator.map((d) => d.id)).toEqual([other.id]);
	});

	it('each replaced free deck lends its owner to one campaign deck', () => {
		const { doc, aUid, bUid } = seed();
		const [same] = addFreeDecks(doc, bUid, [
			{ investigator: '01001', versions: chain('01001', 1) }
		]);
		const [maybe] = addFreeDecks(doc, aUid, [{ investigator: '01002', versions: [] }]);
		const matches = freeDeckMatches(doc, [
			asChain('01001', chain('01001', 1, 2)),
			asChain('01002', []),
			asChain('01002', []), // a second Daisy: the one replaced entry is taken
			asChain('01003', [])
		]);
		expect(inheritedOwners(matches, new Set([same.id, maybe.id]))).toEqual([
			bUid,
			aUid,
			null,
			null
		]);
		// An entry left in place lends nothing.
		expect(inheritedOwners(matches, new Set([same.id]))).toEqual([bUid, null, null, null]);
	});

	it('a free import leaves out recorded decks and repeats', () => {
		const { doc, aUid } = seed();
		const c = createCampaign(doc, { campaignCode: 'notz', title: 'C' });
		addDeck(doc, c.id, { ownerUid: aUid, investigator: '01001', versions: chain('01001', 1, 2) });
		addFreeDecks(doc, aUid, [{ investigator: '01002', versions: chain('01002', 5) }]);

		const sorted = sortFreeImport(doc, [
			asChain('01001', chain('01001', 2)), // in the campaign
			asChain('01002', chain('01002', 5, 6)), // already free
			asChain('01003', chain('01003', 20, 21)),
			asChain('01003', chain('01003', 21)), // the line above again
			asChain('01004', chain('01004', 30))
		]);
		expect(sorted).toMatchObject({ inCampaign: 1, alreadyFree: 1, repeated: 1 });
		expect(sorted.keep.map((k) => k.investigator.investigatorCode)).toEqual(['01003', '01004']);
	});
});
