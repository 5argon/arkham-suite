import { describe, expect, it } from 'vitest';

import {
	ArkhamBuildFileError,
	archiveOwners,
	canImport,
	importSteps,
	planArkhamBuildImport,
	planChanges,
	queryRows,
	activeFacetCount,
	emptyFacets,
	type RowFacets,
	readArkhamBuildExport,
	reviewArkhamBuildChains
} from './arkham-build-import';
import {
	addDeck,
	addFreeDecks,
	addPlayer,
	createCampaign,
	setFreeDeckVersions,
	type DeckVersion
} from './document';
import { databaseWithPlayer } from './test-database';

interface Raw {
	id: number | string;
	prev?: number | string;
	next?: number | string;
	source?: string | null;
	inv?: string;
	tags?: string;
	problem?: string;
	updated?: string;
	slots?: Record<string, number>;
}

function raw(d: Raw) {
	return {
		id: d.id,
		investigator_code: d.inv ?? '01001',
		name: `Deck ${d.id}`,
		slots: d.slots ?? { '01006': 1 },
		meta: '{}',
		tags: d.tags ?? 'guardian',
		problem: d.problem ?? null,
		source: d.source === undefined ? 'arkhamdb' : d.source,
		previous_deck: d.prev ?? null,
		next_deck: d.next ?? null,
		date_creation: '2024-01-01T00:00:00+00:00',
		date_update: d.updated ?? '2024-02-01T00:00:00+00:00'
	};
}

function file(...decks: Raw[]) {
	return {
		version: 10,
		data: { data: { decks: Object.fromEntries(decks.map((d) => [String(d.id), raw(d)])) } }
	};
}

/** Versions of ArkhamDB decks with these ids, as an import would store them. */
function versions(investigator: string, ...ids: number[]): DeckVersion[] {
	return ids.map((id, i) => ({
		sequenceIndex: i,
		ahdbJson: JSON.stringify({ id, investigator_code: investigator, slots: {} })
	}));
}

describe('reading an arkham.build export', () => {
	it('walks each upgrade chain from its latest version, oldest first', () => {
		const { chains, versionCount, unreadable } = readArkhamBuildExport(
			file(
				{ id: 1, next: 2 },
				{ id: 2, prev: 1, next: 3 },
				{ id: 3, prev: 2, updated: '2024-05-01T00:00:00+00:00' },
				{ id: 'abc', source: 'account', inv: '01002' }
			)
		);
		expect(versionCount).toBe(4);
		expect(unreadable).toBe(0);
		expect(chains.map((c) => [c.id, c.upgrades, c.storage])).toEqual([
			['3', 2, 'arkhamdb'],
			['abc', 0, 'account']
		]);
		expect(chains[0].versions.map((v) => JSON.parse(v.ahdbJson).id)).toEqual([1, 2, 3]);
		expect(chains[0].versions.map((v) => v.sequenceIndex)).toEqual([0, 1, 2]);
		expect(chains[0].updatedAt).toBe(Date.parse('2024-05-01T00:00:00+00:00'));
	});

	it('names where each deck was kept', () => {
		const { chains } = readArkhamBuildExport(
			file(
				{ id: 1 },
				{ id: 'a', source: 'account' },
				{ id: 'b', source: 'local' },
				{ id: 'c', source: null }
			)
		);
		expect(Object.fromEntries(chains.map((c) => [c.id, c.storage]))).toEqual({
			'1': 'arkhamdb',
			a: 'account',
			b: 'browser',
			c: 'browser'
		});
	});

	it('drops the class names ArkhamDB tags every deck with, keeps the owner’s own tags', () => {
		const { chains } = readArkhamBuildExport(
			file({ id: 1, tags: 'guardian, Seeker beginner  starter beginner', problem: 'too_few_cards' })
		);
		expect(chains[0].tags).toEqual(['beginner', 'starter']);
		expect(chains[0].problem).toBe('too_few_cards');
	});

	it('survives a loop and a link to a version that is not in the file', () => {
		const { chains } = readArkhamBuildExport(
			file({ id: 1, prev: 2, next: 99 }, { id: 2, prev: 1, next: 1 })
		);
		expect(chains).toHaveLength(1);
		expect(chains[0].versions).toHaveLength(2);
	});

	it('counts entries that are not decks and refuses other files', () => {
		const f = file({ id: 1 });
		(f.data.data.decks as Record<string, unknown>).junk = { id: 5 };
		expect(readArkhamBuildExport(f).unreadable).toBe(1);
		expect(() => readArkhamBuildExport({ formatVersion: 3 })).toThrow(ArkhamBuildFileError);
		expect(() => readArkhamBuildExport(null)).toThrow(ArkhamBuildFileError);
	});
});

describe('standing against the Database', () => {
	function seed() {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const bob = addPlayer(doc, { name: 'Bob' });
		return { doc, aCode: doc.players[0].playerCode, bCode: bob.playerCode };
	}

	it('sorts each chain into new, recorded in a campaign, or already free', () => {
		const { doc, aCode, bCode } = seed();
		const camp = createCampaign(doc, { campaignCode: 'notz', title: 'Night' });
		addDeck(doc, camp.id, {
			ownerCode: aCode,
			investigator: '01001',
			versions: versions('01001', 11, 12)
		});
		const [free] = addFreeDecks(doc, bCode, [
			{ investigator: '01002', versions: versions('01002', 21) }
		]);

		const { chains } = readArkhamBuildExport(
			file(
				{ id: 11, next: 12 },
				{ id: 12, prev: 11, next: 13 },
				{ id: 13, prev: 12 },
				{ id: 21, inv: '01002', next: 22 },
				{ id: 22, inv: '01002', prev: 21 },
				{ id: 31 },
				{ id: 41, next: 42 },
				// Its upgrade bought Police Badge (2 XP).
				{ id: 42, prev: 41, slots: { '01006': 1, '01527': 1 } }
			)
		);
		const rows = Object.fromEntries(
			reviewArkhamBuildChains(doc, chains).map((r) => [r.chain.id, r])
		);

		expect(rows['13'].standing).toMatchObject({ kind: 'recorded' });
		if (rows['13'].standing.kind === 'recorded')
			expect(rows['13'].standing.places[0]).toMatchObject({
				recordId: camp.id,
				ownerCode: aCode,
				versions: 2
			});
		expect(canImport(rows['13'].standing)).toBe(false);

		expect(rows['22'].standing).toMatchObject({ kind: 'free', extra: 1, missing: 0 });
		if (rows['22'].standing.kind === 'free') expect(rows['22'].standing.deck.id).toBe(free.id);

		expect(rows['31']).toMatchObject({ standing: { kind: 'new' } });
		expect(rows['42']).toMatchObject({ standing: { kind: 'new' } });

		// Whose they are in the archive. Any of them can come in anyway, for anyone, also the player
		// whose it already is there (it then counts twice for them, which they asked for).
		expect(archiveOwners(Object.values(rows))).toMatchObject([{ playerCode: aCode, decks: 1 }]);
		for (const owner of ['someone-else', aCode]) {
			const anyway = planArkhamBuildImport(
				Object.values(rows),
				new Set(['22', '31', '42']),
				owner,
				'updated',
				0,
				new Set(['13'])
			);
			expect(anyway.add.map((a) => a.ownerCode)).toEqual([owner]);
			expect(anyway.update).toEqual([]);
		}

		// The steps: in the archive, then the ones that can come in, then those unlikely played: never
		// upgraded (31), or holding no cards with XP (22, upgraded but level 0 only). 42 bought Police Badge.
		const steps = importSteps(Object.values(rows));
		const ids = (r: { chain: { id: string } }[]) => r.map((x) => x.chain.id).sort();
		expect(ids(steps.inArchive)).toEqual(['13']);
		expect(ids(steps.importable)).toEqual(['22', '31', '42']);
		expect(ids(steps.unlikelyPlayed)).toEqual(['22', '31']);
		expect(steps.nothingNew).toEqual([]);
	});

	it('leaves a free deck alone when the file has nothing new or would lose versions', () => {
		const { doc, aCode } = seed();
		addFreeDecks(doc, aCode, [{ investigator: '01001', versions: versions('01001', 1, 2, 3) }]);
		const { chains } = readArkhamBuildExport(file({ id: 1, next: 2 }, { id: 2, prev: 1 }));
		const [row] = reviewArkhamBuildChains(doc, chains);
		expect(row.standing).toMatchObject({ kind: 'free', extra: 0, missing: 1 });
		expect(canImport(row.standing)).toBe(false);
		expect(importSteps([row]).nothingNew).toEqual([row]);
	});
});

describe('the import plan', () => {
	it('adds the new decks for the player, updates free decks, skips the removed and the rest', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const aCode = doc.players[0].playerCode;
		const bob = addPlayer(doc, { name: 'Bob' });
		const [free] = addFreeDecks(doc, aCode, [
			{ investigator: '01002', versions: versions('01002', 21) }
		]);
		const { chains } = readArkhamBuildExport(
			file(
				{ id: 21, inv: '01002', next: 22 },
				{ id: 22, inv: '01002', prev: 21 },
				{ id: 31, updated: '2024-03-01T00:00:00+00:00' },
				{ id: 41 }
			)
		);
		const rows = reviewArkhamBuildChains(doc, chains);
		const removed = new Set(['41']);
		const plan = planArkhamBuildImport(rows, removed, bob.playerCode, 'updated', 999);
		expect(plan.add).toHaveLength(1);
		expect(plan.add[0]).toMatchObject({
			ownerCode: bob.playerCode,
			date: Date.parse('2024-03-01T00:00:00+00:00')
		});
		expect(plan.update).toEqual([
			{ id: free.id, versions: chains.find((c) => c.id === '22')!.versions }
		]);

		expect(planArkhamBuildImport(rows, removed, aCode, 'today', 999).add[0].date).toBe(999);

		const changes = planChanges(doc, plan);
		expect(changes.get(aCode)).toEqual({ playerCode: aCode, before: 1, added: 0, updated: 1 });
		expect(changes.get(bob.playerCode)).toEqual({
			playerCode: bob.playerCode,
			before: 0,
			added: 1,
			updated: 0
		});
	});

	it('a free deck keeps its owner and date when its versions are replaced', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const [free] = addFreeDecks(doc, doc.players[0].playerCode, [
			{ investigator: '01001', versions: versions('01001', 1), date: 5 }
		]);
		setFreeDeckVersions(doc, free.id, versions('01001', 1, 2));
		expect(doc.freeDecks[0]).toMatchObject({ ownerCode: doc.players[0].playerCode, date: 5 });
		expect(doc.freeDecks[0].versions).toHaveLength(2);
	});
});

describe('the review list', () => {
	it('filters by what is here, legality, upgrades, where it was kept and words', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		addFreeDecks(doc, doc.players[0].playerCode, [
			{ investigator: '01001', versions: versions('01001', 9) }
		]);
		const { chains } = readArkhamBuildExport(
			file(
				{ id: 1, next: 2, updated: '2024-01-01T00:00:00+00:00' },
				{ id: 2, prev: 1, updated: '2024-01-02T00:00:00+00:00', tags: 'guardian beginner' },
				{
					id: 'x',
					source: 'account',
					inv: '01002',
					problem: 'too_few_cards',
					updated: '2024-03-01T00:00:00+00:00'
				},
				{ id: 9, updated: '2023-01-01T00:00:00+00:00' }
			)
		);
		const rows = reviewArkhamBuildChains(doc, chains);
		const q = { search: '', sort: 'updated' as const, facets: emptyFacets() };
		const f = (patch: Partial<RowFacets>) => ({ ...q, facets: { ...emptyFacets(), ...patch } });
		const ids = (r: { chain: { id: string } }[]) => r.map((x) => x.chain.id);
		expect(ids(queryRows(rows, q))).toEqual(['x', '2', '9']);
		expect(ids(queryRows(rows, f({ here: new Set(['detached']) })))).toEqual(['9']);
		expect(ids(queryRows(rows, f({ here: new Set(['new']) })))).toEqual(['x', '2']);
		expect(ids(queryRows(rows, f({ legal: new Set(['problem']) })))).toEqual(['x']);
		expect(ids(queryRows(rows, f({ legal: new Set(['legal']) })))).toEqual(['2', '9']);
		expect(ids(queryRows(rows, f({ upgraded: new Set(['yes']) })))).toEqual(['2']);
		expect(ids(queryRows(rows, f({ upgraded: new Set(['no']) })))).toEqual(['x', '9']);
		expect(ids(queryRows(rows, f({ kept: new Set(['account']) })))).toEqual(['x']);
		expect(ids(queryRows(rows, f({ investigators: new Set(['01002']) })))).toEqual(['x']);
		expect(ids(queryRows(rows, f({ classes: new Set(['guardian']) })))).toEqual(['2', '9']);
		expect(ids(queryRows(rows, { ...q, search: 'BEGIN' }))).toEqual(['2']);
		expect(ids(queryRows(rows, { ...q, sort: 'upgrades' }))).toEqual(['2', 'x', '9']);
		expect(
			activeFacetCount(f({ kept: new Set(['account']), classes: new Set(['seeker']) }).facets)
		).toBe(2);
	});
});
