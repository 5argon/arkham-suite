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
	attachFreeDecks,
	createCampaign,
	detachDeck,
	findFreeDeck,
	freeDecksOf,
	removeFreeDecks,
	removePlayer,
	updateFreeDeck,
	type DeckVersion
} from './document';
import { databaseWithPlayer } from './test-database';
import { GUESTS, deckCounts, decksOf } from './deck-list';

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
	const doc = databaseWithPlayer({ name: 'Anna' });
	const bob = addPlayer(doc, { name: 'Bob' });
	return { doc, aCode: doc.players[0].playerCode, bCode: bob.playerCode };
}

describe('free decks in the document', () => {
	it('a new database has none', () => {
		const { doc } = seed();
		expect(doc.freeDecks).toEqual([]);
	});

	it('adds decks and investigator-only plays for a roster member only', () => {
		const { doc, aCode } = seed();
		const added = addFreeDecks(doc, aCode, [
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
		const { doc, aCode, bCode } = seed();
		const [deck] = addFreeDecks(doc, aCode, [{ investigator: '01001', versions: [] }]);
		updateFreeDeck(doc, deck.id, { ownerCode: 'ZZZ-2DE-FGH' });
		expect(findFreeDeck(doc, deck.id)?.ownerCode).toBe(aCode);
		updateFreeDeck(doc, deck.id, { ownerCode: bCode, date: 5 });
		expect(findFreeDeck(doc, deck.id)).toMatchObject({ ownerCode: bCode, date: 5 });
		updateFreeDeck(doc, deck.id, { date: null });
		expect(findFreeDeck(doc, deck.id)?.date).toBeNull();
	});

	it('keeps decks for no player, and moves them to and from a player', () => {
		const { doc, aCode } = seed();
		const [kept] = addFreeDecks(doc, null, [{ investigator: '01001', versions: [] }]);
		expect(kept.ownerCode).toBeNull();
		const [deck] = addFreeDecks(doc, aCode, [{ investigator: '01002', versions: [] }]);
		updateFreeDeck(doc, deck.id, { ownerCode: null });
		expect(freeDecksOf(doc, null).map((d) => d.id)).toEqual([kept.id, deck.id]);
		updateFreeDeck(doc, kept.id, { ownerCode: aCode });
		expect(freeDecksOf(doc, aCode).map((d) => d.id)).toEqual([kept.id]);
	});

	it("counts no player's decks, campaign decks nobody was given among them, after the roster", () => {
		const { doc, aCode } = seed();
		addFreeDecks(doc, null, [{ investigator: '01001', versions: chain('01001', 7) }]);
		addFreeDecks(doc, aCode, [{ investigator: '01002', versions: [] }]);
		const c = createCampaign(doc, { campaignCode: 'core', title: 'Night' });
		addDeck(doc, c.id, asChain('01003', chain('01003', 8)));
		const counts = deckCounts(doc);
		expect(counts.at(-2)).toMatchObject({ playerCode: null, decks: 2, detached: 1, archive: 1 });
		expect(counts.find((x) => x.playerCode === aCode)).toMatchObject({ decks: 1, investigator: 1 });
		expect(decksOf(doc, null).map((d) => d.source)).toEqual(['campaign', 'detached']);
	});

	it("lists a removed player's campaign decks as a guest's, with the name the campaign keeps", () => {
		const { doc, aCode, bCode } = seed();
		const c = createCampaign(doc, { campaignCode: 'core', title: 'Night' });
		addDeck(doc, c.id, { ...asChain('01003', chain('01003', 8)), ownerCode: aCode });
		addDeck(doc, c.id, { ...asChain('01004', chain('01004', 9)), ownerCode: bCode });
		expect(decksOf(doc, GUESTS)).toEqual([]);
		removePlayer(doc, bCode);
		const guests = decksOf(doc, GUESTS);
		expect(guests).toHaveLength(1);
		expect(guests[0].owner?.name).toBe('Bob');
		expect(deckCounts(doc).at(-1)).toMatchObject({ playerCode: GUESTS, decks: 1, archive: 1 });
	});

	it('attaches free decks to a record, keeping a player only when they play in it', () => {
		const { doc, aCode, bCode } = seed();
		const c = createCampaign(doc, { campaignCode: 'core', title: 'Night' });
		addDeck(doc, c.id, { ...asChain('01001', chain('01001', 1)), ownerCode: aCode });
		const [mine] = addFreeDecks(doc, aCode, [
			{ investigator: '01002', versions: chain('01002', 2, 3) }
		]);
		const [theirs] = addFreeDecks(doc, bCode, [{ investigator: '01003', versions: [] }]);
		const [nobody] = addFreeDecks(doc, null, [{ investigator: '01004', versions: [] }]);
		expect(attachFreeDecks(doc, c.id, [mine.id, theirs.id, nobody.id], false)).toEqual({
			attached: 3,
			trimmed: 0
		});
		expect(doc.freeDecks).toEqual([]);
		expect(c.decks.map((d) => d.ownerCode)).toEqual([aCode, aCode, null, null]);
		expect(c.decks[1].versions).toHaveLength(2);
	});

	it('a standalone keeps only the latest version of an attached deck', () => {
		const { doc, aCode } = seed();
		const c = createCampaign(doc, { campaignCode: 'core', title: 'Night' });
		const [deck] = addFreeDecks(doc, aCode, [
			{ investigator: '01002', versions: chain('01002', 2, 3) }
		]);
		expect(attachFreeDecks(doc, c.id, [deck.id], true)).toEqual({ attached: 1, trimmed: 1 });
		expect(c.decks[0].versions).toEqual([{ ...chain('01002', 2, 3)[1], sequenceIndex: 0 }]);
	});

	it("detaching a record's deck keeps it for no player, dated as the record", () => {
		const { doc, aCode } = seed();
		const c = createCampaign(doc, { campaignCode: 'core', title: 'Night' });
		c.finishDate = 123;
		const deck = addDeck(doc, c.id, { ...asChain('01001', chain('01001', 1)), ownerCode: aCode })!;
		const free = detachDeck(doc, c.id, deck.id);
		expect(c.decks).toEqual([]);
		expect(free).toMatchObject({ ownerCode: null, date: 123, versions: deck.versions });
	});

	it('removes decks by id', () => {
		const { doc, aCode } = seed();
		const added = addFreeDecks(doc, aCode, [
			{ investigator: '01001', versions: [] },
			{ investigator: '01002', versions: [] }
		]);
		removeFreeDecks(doc, [added[0].id]);
		expect(doc.freeDecks.map((d) => d.id)).toEqual([added[1].id]);
	});

	it('removing a player takes their free decks with them', () => {
		const { doc, aCode, bCode } = seed();
		addFreeDecks(doc, aCode, [{ investigator: '01001', versions: [] }]);
		addFreeDecks(doc, bCode, [{ investigator: '01002', versions: [] }]);
		removePlayer(doc, bCode);
		expect(freeDecksOf(doc, bCode)).toEqual([]);
		expect(freeDecksOf(doc, aCode)).toHaveLength(1);
	});

	it('removing a player can move their free decks to no player', () => {
		const { doc, aCode, bCode } = seed();
		const [kept] = addFreeDecks(doc, bCode, [{ investigator: '01002', versions: [] }]);
		removePlayer(doc, bCode, true);
		expect(freeDecksOf(doc, null).map((d) => d.id)).toEqual([kept.id]);
		expect(freeDecksOf(doc, aCode)).toEqual([]);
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
		const { doc, aCode } = seed();
		const [early] = addFreeDecks(doc, aCode, [
			{ investigator: '01001', versions: chain('01001', 1, 2) }
		]);
		addFreeDecks(doc, aCode, [{ investigator: '01001', versions: chain('01001', 7) }]);
		// The campaign's chain is the same deck, upgraded further.
		const [m] = freeDeckMatches(doc, [asChain('01001', chain('01001', 1, 2, 3))]);
		expect(m.same.map((d) => d.id)).toEqual([early.id]);
		expect(m.sameInvestigator).toEqual([]);
	});

	it('the same id under another investigator is another deck', () => {
		const { doc, aCode } = seed();
		addFreeDecks(doc, aCode, [{ investigator: '01001', versions: chain('01001', 1) }]);
		const matches = freeDeckMatches(doc, [asChain('01002', chain('01002', 1))]);
		expect(hasFreeDeckMatch(matches)).toBe(false);
	});

	it('offers deck-less entries of the same investigator, never decklists', () => {
		const { doc, aCode, bCode } = seed();
		const [placeholder] = addFreeDecks(doc, aCode, [{ investigator: '01001', versions: [] }]);
		const [other] = addFreeDecks(doc, bCode, [{ investigator: '01001', versions: [] }]);
		addFreeDecks(doc, aCode, [{ investigator: '01002', versions: [] }]);
		addFreeDecks(doc, aCode, [{ investigator: '01001', versions: chain('01001', 9) }]);
		// An investigator added to a campaign without a deck has no versions.
		const [m] = freeDeckMatches(doc, [asChain('01001', [])]);
		expect(m.same).toEqual([]);
		expect(m.sameInvestigator.map((d) => d.id)).toEqual([placeholder.id, other.id]);
		// A deck whose player is known offers only that player's entries.
		const [owned] = freeDeckMatches(doc, [{ ...asChain('01001', []), ownerCode: bCode }]);
		expect(owned.sameInvestigator.map((d) => d.id)).toEqual([other.id]);
		// A deck of no player yet offers only its campaign's players' entries and no player's.
		const [none] = addFreeDecks(doc, null, [{ investigator: '01001', versions: [] }]);
		const [inCampaign] = freeDeckMatches(doc, [
			{ ...asChain('01001', []), players: new Set([aCode]) }
		]);
		expect(inCampaign.sameInvestigator.map((d) => d.id)).toEqual([placeholder.id, none.id]);
	});

	it('each replaced free deck lends its owner to one campaign deck', () => {
		const { doc, aCode, bCode } = seed();
		const [same] = addFreeDecks(doc, bCode, [
			{ investigator: '01001', versions: chain('01001', 1) }
		]);
		const [maybe] = addFreeDecks(doc, aCode, [{ investigator: '01002', versions: [] }]);
		const matches = freeDeckMatches(doc, [
			asChain('01001', chain('01001', 1, 2)),
			asChain('01002', []),
			asChain('01002', []), // a second Daisy: the one replaced entry is taken
			asChain('01003', [])
		]);
		expect(inheritedOwners(matches, new Set([same.id, maybe.id]))).toEqual([
			bCode,
			aCode,
			null,
			null
		]);
		// An entry left in place lends nothing.
		expect(inheritedOwners(matches, new Set([same.id]))).toEqual([bCode, null, null, null]);
	});

	it('a free import leaves out recorded decks and repeats', () => {
		const { doc, aCode } = seed();
		const c = createCampaign(doc, { campaignCode: 'notz', title: 'C' });
		addDeck(doc, c.id, { ownerCode: aCode, investigator: '01001', versions: chain('01001', 1, 2) });
		addFreeDecks(doc, aCode, [{ investigator: '01002', versions: chain('01002', 5) }]);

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
