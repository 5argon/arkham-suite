import { describe, expect, it } from 'vitest';

import { importCampaignShare, serializeCampaignShare } from './campaign-share';
import {
	addBookmark,
	addDeck,
	addParticipant,
	addOneOffGuest,
	addPlayer,
	allPlayers,
	assignDeckOwner,
	changeCampaignCode,
	DATABASE_FORMAT_VERSION,
	createCampaign,
	createEmptyDatabase,
	createPlayGroup,
	createStandalone,
	defaultCampaignTitle,
	findCampaign,
	findPlayGroup,
	insertRecord,
	parseDatabaseDocument,
	relabelBookmark,
	removeBookmark,
	removeRecord,
	removeDeck,
	removeParticipant,
	removePlayer,
	removePlayGroup,
	resolveParticipant,
	rosterTier,
	setPlayerStarred,
	setSubProfiles,
	subProfileChoices,
	subProfileUids,
	setRecordLinkedLogs,
	setRecordLogs,
	setManualAchievement,
	updateRecordGeneral,
	updateParticipant,
	updatePlayer,
	updatePlayGroup,
	type DatabaseDocument
} from './document';
import { listData } from './archive-list';
import { DatabaseError } from './errors';
import { resolvedParticipants } from './repository';
import { collectUids, generateUniqueUid, normalizeUid, UID_PATTERN } from './uid';

function seed(): DatabaseDocument {
	return createEmptyDatabase({ name: 'Keeper', iconCardCode: '01001' });
}

describe('uid', () => {
	it('normalizes and validates the XXX-XXX-XXX format', () => {
		expect(normalizeUid(' abc-2de-fgh ')).toBe('ABC-2DE-FGH');
		expect(normalizeUid('ABC2DEFGH')).toBeNull();
		expect(normalizeUid('ABC-2DE-FG')).toBeNull();
		expect(normalizeUid('ABO-0DE-FGH')).toBeNull(); // O and 0 excluded
	});
});

describe('createEmptyDatabase', () => {
	it('stamps the current format and an owner with a uid', () => {
		const doc = seed();
		expect(doc.formatVersion).toBe(DATABASE_FORMAT_VERSION);
		expect(DATABASE_FORMAT_VERSION).toBe(1);
		expect(doc.owner.name).toBe('Keeper');
		expect(doc.owner.uid).toMatch(UID_PATTERN);
		expect(doc.players).toEqual([]);
		expect(doc.playGroups).toEqual([]);
		expect(doc.campaigns).toEqual([]);
		expect(doc.standalones).toEqual([]);
		expect(doc.bookmarks).toEqual([]);
	});

	it('defaults a missing icon to 01001', () => {
		expect(createEmptyDatabase({ name: 'Nameless' }).owner.iconCardCode).toBe('01001');
	});
});

describe('player roster', () => {
	it('adds sub-players with their own uid', () => {
		const doc = seed();
		const p = addPlayer(doc, { name: 'Ally' });
		expect(doc.players).toHaveLength(1);
		expect(p.uid).toMatch(UID_PATTERN);
		expect(p.uid).not.toBe(doc.owner.uid);
	});

	it('updatePlayer writes through to participant snapshots (live propagation)', () => {
		const doc = seed();
		const ally = addPlayer(doc, { name: 'Ally', iconCardCode: '02002' });
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		addParticipant(doc, c.id, { uid: ally.uid, name: 'Ally', iconCardCode: '02002' });
		updatePlayer(doc, ally.uid, { name: 'Ally Renamed', iconCardCode: '03003' });
		const snap = findCampaign(doc, c.id)!.participants.find((p) => p.uid === ally.uid)!;
		expect(snap).toMatchObject({ name: 'Ally Renamed', iconCardCode: '03003' });
	});

	it('removePlayer freezes the member as a guest in history (decks kept)', () => {
		const doc = seed();
		const ally = addPlayer(doc, { name: 'Ally', iconCardCode: '02002' });
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		addParticipant(doc, c.id, { uid: ally.uid, name: 'Ally', iconCardCode: '02002' });
		const deck = addDeck(doc, c.id, { ownerUid: ally.uid, investigator: '01001', versions: [] })!;

		removePlayer(doc, ally.uid);

		expect(doc.players).toHaveLength(0);
		const cc = findCampaign(doc, c.id)!;
		// Still a participant — now a frozen guest.
		const part = cc.participants.find((p) => p.uid === ally.uid)!;
		expect(part).toMatchObject({ name: 'Ally', iconCardCode: '02002' });
		expect(resolveParticipant(doc, part).isGuest).toBe(true);
		// Deck ownership preserved.
		expect(cc.decks.find((d) => d.id === deck.id)!.ownerUid).toBe(ally.uid);
	});

	it('refuses to remove the owner', () => {
		const doc = seed();
		removePlayer(doc, doc.owner.uid);
		expect(doc.owner).toBeDefined();
	});
});

describe('starred players', () => {
	function roster() {
		const doc = seed();
		const [ann, ben, cat, dan] = ['Ann', 'Ben', 'Cat', 'Dan'].map((name) =>
			addPlayer(doc, { name })
		);
		return { doc, ann, ben, cat, dan };
	}
	const names = (players: { name: string }[]) => players.map((p) => p.name);

	it('lists the owner, then starred sub-players, then the rest, each in roster order', () => {
		const { doc, ben, dan } = roster();
		setPlayerStarred(doc, dan.uid, true);
		setPlayerStarred(doc, ben.uid, true);
		expect(names(allPlayers(doc))).toEqual(['Keeper', 'Ben', 'Dan', 'Ann', 'Cat']);
		// The stored roster order is untouched.
		expect(names(doc.players)).toEqual(['Ann', 'Ben', 'Cat', 'Dan']);
	});

	it('unstarring drops the flag and never stars the owner', () => {
		const { doc, ann } = roster();
		setPlayerStarred(doc, ann.uid, true);
		setPlayerStarred(doc, ann.uid, false);
		expect('starred' in doc.players[0]).toBe(false);
		setPlayerStarred(doc, doc.owner.uid, true);
		expect(doc.owner.starred).toBeUndefined();
		expect(rosterTier(doc, doc.owner.uid)).toBe(0);
	});

	it('stamps the document only on a change', () => {
		const { doc, ann } = roster();
		doc.updatedAt = 0;
		setPlayerStarred(doc, ann.uid, false);
		expect(doc.updatedAt).toBe(0);
		setPlayerStarred(doc, ann.uid, true);
		expect(doc.updatedAt).toBeGreaterThan(0);
	});

	it("orders a record's players and decks the same way, guests last", () => {
		const { doc, ann, cat } = roster();
		setPlayerStarred(doc, cat.uid, true);
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		addOneOffGuest(doc, c.id, { name: 'Guest' });
		for (const p of [ann, cat, doc.owner]) {
			addParticipant(doc, c.id, { uid: p.uid, name: p.name });
			addDeck(doc, c.id, { ownerUid: p.uid, investigator: '01001', versions: [] });
		}
		const { players, decks } = resolvedParticipants(doc, findCampaign(doc, c.id)!);
		expect(names(players)).toEqual(['Keeper', 'Cat', 'Ann', 'Guest']);
		expect(decks.map((d) => d.owner?.name)).toEqual(['Keeper', 'Cat', 'Ann']);
	});

	it('puts starred players first in the archive filter, the rest by name', () => {
		const { doc, ann, ben, dan } = roster();
		setPlayerStarred(doc, dan.uid, true);
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		for (const p of [ben, ann, dan, doc.owner]) addParticipant(doc, c.id, p);
		const { filterOptions } = listData(doc, { page: 1, pageSize: 10, name: '', sort: 'date' });
		expect(names(filterOptions.players)).toEqual(['Keeper', 'Dan', 'Ann', 'Ben']);
	});
});

describe('campaigns', () => {
	it('creates a campaign with the owner as the sole participant', () => {
		const doc = seed();
		const c = createCampaign(doc, {
			campaignCode: 'the_dunwich_legacy',
			title: 'Dunwich',
			difficulty: 'hard'
		});
		expect(c.difficulty).toBe('hard');
		expect(c.participants).toEqual([{ uid: doc.owner.uid, name: 'Keeper', iconCardCode: '01001' }]);
		expect(doc.campaigns).toHaveLength(1);
	});

	it('updates general fields and removes campaigns', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'Old' });
		updateRecordGeneral(doc, c.id, { title: 'New', draft: true, finishDate: 123 });
		expect(findCampaign(doc, c.id)).toMatchObject({ title: 'New', draft: true, finishDate: 123 });
		removeRecord(doc, c.id);
		expect(doc.campaigns).toHaveLength(0);
	});
});

describe('participants', () => {
	it('adds a guest by typed uid and resolves it as a frozen guest', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const guest = addParticipant(doc, c.id, {
			uid: 'abc-2de-fgh',
			name: 'Cassidy',
			iconCardCode: '05005'
		})!;
		expect(guest.uid).toBe('ABC-2DE-FGH'); // normalized
		expect(resolveParticipant(doc, guest)).toMatchObject({ name: 'Cassidy', isGuest: true });
	});

	it('adds a one-off guest with a freshly minted uid (frozen, never in the roster)', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const guest = addOneOffGuest(doc, c.id, { name: 'Once-a-year Pal', iconCardCode: '05005' })!;
		expect(UID_PATTERN.test(guest.uid)).toBe(true); // a real, unique uid was minted
		expect(doc.players.some((p) => p.uid === guest.uid)).toBe(false); // not a roster member
		expect(resolveParticipant(doc, guest)).toMatchObject({
			name: 'Once-a-year Pal',
			isGuest: true
		});
	});

	it('a roster member added as participant resolves live (snapshot ignored)', () => {
		const doc = seed();
		const ally = addPlayer(doc, { name: 'Ally', iconCardCode: '02002' });
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		// Even passing a stale name, the roster wins.
		const p = addParticipant(doc, c.id, { uid: ally.uid, name: 'STALE', iconCardCode: '99999' })!;
		expect(p.name).toBe('Ally');
		expect(resolveParticipant(doc, p)).toMatchObject({ name: 'Ally', isGuest: false });
	});

	it('rejects an invalid uid and is idempotent on re-add', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		expect(addParticipant(doc, c.id, { uid: 'nope', name: 'X' })).toBeUndefined();
		addParticipant(doc, c.id, { uid: 'abc-2de-fgh', name: 'C' });
		addParticipant(doc, c.id, { uid: 'ABC-2DE-FGH', name: 'C again' });
		expect(
			findCampaign(doc, c.id)!.participants.filter((p) => p.uid === 'ABC-2DE-FGH')
		).toHaveLength(1);
	});

	it('updateParticipant edits a guest snapshot; removeParticipant orphans their decks', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const g = addParticipant(doc, c.id, { uid: 'abc-2de-fgh', name: 'C', iconCardCode: '01001' })!;
		const deck = addDeck(doc, c.id, { ownerUid: g.uid, investigator: '01001', versions: [] })!;
		updateParticipant(doc, c.id, g.uid, { name: 'Cassidy' });
		expect(findCampaign(doc, c.id)!.participants.find((p) => p.uid === g.uid)!.name).toBe(
			'Cassidy'
		);
		removeParticipant(doc, c.id, g.uid);
		const cc = findCampaign(doc, c.id)!;
		expect(cc.participants.find((p) => p.uid === g.uid)).toBeUndefined();
		expect(cc.decks.find((d) => d.id === deck.id)!.ownerUid).toBeNull();
	});
});

describe('logs and achievements', () => {
	it('wholesale-replaces logs and deep-copies args', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const args = [{ type: 'number' as const, value: '3' }];
		setRecordLogs(doc, c.id, [
			{ key: 'campaign_notes.paths_known', section: 'campaign_notes', args }
		]);
		const stored = findCampaign(doc, c.id)!.logs;
		expect(stored).toHaveLength(1);
		expect(stored[0].args).not.toBe(args);
		setRecordLogs(doc, c.id, []);
		expect(findCampaign(doc, c.id)!.logs).toHaveLength(0);
	});

	it('changeCampaignCode swaps the code and clears logs, linked log and achievements', () => {
		const doc = seed();
		const c = createCampaign(doc, {
			campaignCode: 'the_dunwich_legacy',
			title: defaultCampaignTitle('the_dunwich_legacy')
		});
		setRecordLogs(doc, c.id, [{ key: 'k', section: 's', args: [] }]);
		setRecordLinkedLogs(doc, c.id, [{ key: 'k', section: 's', args: [] }]);
		setManualAchievement(doc, c.id, { family: 'f', achievementId: 'a', itemId: null }, true);
		changeCampaignCode(doc, c.id, 'the_path_to_carcosa');
		const after = findCampaign(doc, c.id)!;
		expect(after.campaignCode).toBe('the_path_to_carcosa');
		expect(after.title).toBe(defaultCampaignTitle('the_path_to_carcosa'));
		expect(after.logs).toHaveLength(0);
		expect(after.linkedLog).toBeUndefined();
		expect(after.manualAchievements).toHaveLength(0);
	});

	it('changeCampaignCode keeps a title the user typed', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'the_dunwich_legacy', title: 'Edge hard 3' });
		changeCampaignCode(doc, c.id, 'the_path_to_carcosa');
		expect(findCampaign(doc, c.id)!.title).toBe('Edge hard 3');
	});

	it('toggles a manual achievement idempotently', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const tick = { family: 'notz', achievementId: 'a1', itemId: null };
		setManualAchievement(doc, c.id, tick, true);
		setManualAchievement(doc, c.id, tick, true);
		expect(findCampaign(doc, c.id)!.manualAchievements).toHaveLength(1);
		setManualAchievement(doc, c.id, tick, false);
		expect(findCampaign(doc, c.id)!.manualAchievements).toHaveLength(0);
	});
});

describe('insertRecord', () => {
	it('routes a standalone to standalones and replaces a record with the same id', () => {
		const doc = seed();
		const s = createStandalone(doc, {
			source: 'pack',
			campaignCode: 'side',
			scenario: 'x',
			title: 'S'
		});
		const copy = { ...JSON.parse(JSON.stringify(s)), title: 'Restored' };
		insertRecord(doc, copy);
		expect(doc.standalones).toHaveLength(1);
		expect(doc.standalones[0].title).toBe('Restored');
		expect(doc.campaigns).toHaveLength(0);
	});
});

describe('removeRecord', () => {
	it('removes a campaign or a standalone by id and leaves the other kind alone', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'C' });
		const s = createStandalone(doc, {
			source: 'pack',
			campaignCode: 'side',
			scenario: 'x',
			title: 'S'
		});
		removeRecord(doc, s.id);
		expect(doc.standalones).toHaveLength(0);
		expect(doc.campaigns).toHaveLength(1);
		removeRecord(doc, c.id);
		expect(doc.campaigns).toHaveLength(0);
	});
});

describe('decks', () => {
	it('adds a deck (sorting versions), assigns owner by uid, and removes it', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const deck = addDeck(doc, c.id, {
			investigator: '01001',
			versions: [
				{ sequenceIndex: 1, ahdbJson: '{}' },
				{ sequenceIndex: 0, ahdbJson: '{}' }
			]
		})!;
		expect(deck.versions.map((v) => v.sequenceIndex)).toEqual([0, 1]);
		expect(deck.investigator.investigatorCode).toBe('01001');
		assignDeckOwner(doc, c.id, deck.id, doc.owner.uid);
		expect(findCampaign(doc, c.id)!.decks[0].ownerUid).toBe(doc.owner.uid);
		removeDeck(doc, c.id, deck.id);
		expect(findCampaign(doc, c.id)!.decks).toHaveLength(0);
	});

	it('assigning a roster owner who is not yet a participant adds them', () => {
		const doc = seed();
		const ally = addPlayer(doc, { name: 'Ally' });
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const deck = addDeck(doc, c.id, { investigator: '01001', versions: [] })!;
		assignDeckOwner(doc, c.id, deck.id, ally.uid);
		expect(findCampaign(doc, c.id)!.participants.some((p) => p.uid === ally.uid)).toBe(true);
	});
});

describe('import validation', () => {
	it('accepts a current-version document round-trip', () => {
		const doc = seed();
		createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const round = parseDatabaseDocument(JSON.parse(JSON.stringify(doc)));
		expect(round.campaigns).toHaveLength(1);
	});

	it('refuses a document missing one of its lists', () => {
		const stored: Record<string, unknown> = JSON.parse(JSON.stringify(seed()));
		delete stored.standalones;
		expect(() => parseDatabaseDocument(stored)).toThrow(DatabaseError);
	});

	it('rejects junk and any off-version format', () => {
		expect(() => parseDatabaseDocument({ nope: true })).toThrow(
			expect.objectContaining({ code: 'database-unrecognized' })
		);
		// Both a newer and an older (un-migratable) format are rejected.
		const newer = seed() as DatabaseDocument & { formatVersion: number };
		newer.formatVersion = DATABASE_FORMAT_VERSION + 1;
		expect(() => parseDatabaseDocument(newer)).toThrow(
			expect.objectContaining({ code: 'database-version' })
		);
		const older = seed() as DatabaseDocument & { formatVersion: number };
		older.formatVersion = DATABASE_FORMAT_VERSION - 1;
		expect(() => parseDatabaseDocument(older)).toThrow(
			expect.objectContaining({
				code: 'database-version',
				detail: { found: DATABASE_FORMAT_VERSION - 1, expected: DATABASE_FORMAT_VERSION }
			})
		);
	});
});

describe('campaign share round-trip', () => {
	/** Build A's database: owner A, sub-player B, campaign with A, B, and guest C. */
	function databaseA(guestCUid: string) {
		const doc = seed();
		updatePlayer(doc, doc.owner.uid, { name: 'Anna' });
		const b = addPlayer(doc, { name: 'Bryn', iconCardCode: '02002' });
		const c = createCampaign(doc, { campaignCode: 'the_dunwich_legacy', title: 'Our Game' });
		addParticipant(doc, c.id, { uid: b.uid, name: 'Bryn', iconCardCode: '02002' });
		addParticipant(doc, c.id, { uid: guestCUid, name: 'Cass', iconCardCode: '05005' });
		return { doc, campaignId: c.id, bUid: b.uid, aUid: doc.owner.uid };
	}

	it('a stranger (D) importing gets everyone as guests', () => {
		const guestC = 'CCC-2DE-FGH';
		const a = databaseA(guestC);
		const json = serializeCampaignShare(a.doc, a.campaignId)!;

		const docD = createEmptyDatabase({ name: 'Dana' });
		const imported = importCampaignShare(docD, JSON.parse(json));
		expect(docD.campaigns).toHaveLength(1);
		expect(imported.id).not.toBe(a.campaignId); // fresh id
		// Anna, Bryn, Cass are all guests in D's file.
		for (const p of imported.participants) expect(resolveParticipant(docD, p).isGuest).toBe(true);
		expect(imported.participants.map((p) => p.name).sort()).toEqual(['Anna', 'Bryn', 'Cass']);
	});

	it('the matching player (C) importing resolves their own entry live', () => {
		const a = databaseA('CCC-2DE-FGH');
		const json = serializeCampaignShare(a.doc, a.campaignId)!;

		// C's own database; force C's owner uid to match the guest uid A used.
		const docC = createEmptyDatabase({ name: 'Cassidy', iconCardCode: '06006' });
		docC.owner.uid = 'CCC-2DE-FGH';
		const imported = importCampaignShare(docC, JSON.parse(json));

		const cEntry = imported.participants.find((p) => p.uid === 'CCC-2DE-FGH')!;
		const resolved = resolveParticipant(docC, cEntry);
		expect(resolved.isGuest).toBe(false);
		expect(resolved.name).toBe('Cassidy'); // C's current name, not A's "Cass"
		expect(resolved.iconCardCode).toBe('06006');
		// Anna and Bryn remain guests for C.
		const others = imported.participants.filter((p) => p.uid !== 'CCC-2DE-FGH');
		for (const p of others) expect(resolveParticipant(docC, p).isGuest).toBe(true);
	});

	it('refuses a shared record missing its logs or achievements', () => {
		const docD = createEmptyDatabase({ name: 'Dana' });
		expect(() =>
			importCampaignShare(docD, {
				shareVersion: 1,
				campaign: { title: 'Old', campaignCode: 'notz', participants: [], decks: [] }
			})
		).toThrow(DatabaseError);
	});

	it('rejects a malformed / newer share file', () => {
		const docD = createEmptyDatabase({ name: 'Dana' });
		expect(() => importCampaignShare(docD, { nope: true })).toThrow(
			expect.objectContaining({ code: 'share-unrecognized' })
		);
		expect(() => importCampaignShare(docD, { shareVersion: 99, campaign: {} })).toThrow(
			expect.objectContaining({ code: 'share-newer', detail: { found: 99 } })
		);
		expect(() => importCampaignShare(docD, { shareVersion: 1, campaign: {} })).toThrow(
			expect.objectContaining({ code: 'share-incomplete' })
		);
	});
});

describe('play groups', () => {
	it('creates a group with a unique uid and sanitized members (roster-only, deduped, ordered)', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, {
			name: 'Crew',
			memberUids: [bob.uid, bob.uid, 'ZZZ-2DE-FGH', doc.owner.uid]
		});
		expect(g.uid).toMatch(UID_PATTERN);
		// duplicate dropped, non-roster uid dropped, original order preserved
		expect(g.memberUids).toEqual([bob.uid, doc.owner.uid]);
		expect(findPlayGroup(doc, g.uid)).toBe(g);
	});

	it('updates a group name + membership and removes a group', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, { name: 'Crew' });
		updatePlayGroup(doc, g.uid, { name: 'Tuesday Crew', memberUids: [bob.uid] });
		expect(findPlayGroup(doc, g.uid)).toMatchObject({
			name: 'Tuesday Crew',
			memberUids: [bob.uid]
		});
		removePlayGroup(doc, g.uid);
		expect(findPlayGroup(doc, g.uid)).toBeUndefined();
	});

	it('strips a removed player from every group membership', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, { name: 'Crew', memberUids: [doc.owner.uid, bob.uid] });
		removePlayer(doc, bob.uid);
		expect(findPlayGroup(doc, g.uid)!.memberUids).toEqual([doc.owner.uid]);
	});

	it('shares one uid namespace: generateUniqueUid avoids owner, players AND groups', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, { name: 'Crew' });
		const taken = collectUids(doc);
		expect(taken.has(doc.owner.uid)).toBe(true);
		expect(taken.has(bob.uid)).toBe(true);
		expect(taken.has(g.uid)).toBe(true);
		const fresh = generateUniqueUid(doc);
		expect(taken.has(fresh)).toBe(false);
	});
});

describe('sub-profiles', () => {
	const setup = () => {
		const doc = createEmptyDatabase({ name: 'Owner' });
		const bob = addPlayer(doc, { name: 'Bob' });
		const crew = createPlayGroup(doc, { name: 'Crew', memberUids: [doc.owner.uid, bob.uid] });
		return { doc, owner: doc.owner.uid, bob: bob.uid, crew: crew.uid };
	};

	it('offers a player the play groups, then everyone else', () => {
		const { doc, owner, bob, crew } = setup();
		expect(subProfileChoices(doc, owner)).toEqual([crew, bob]);
		expect(subProfileChoices(doc, bob)).toEqual([crew, owner]);
	});

	it('keeps those offered, in their order, and forgets an empty pick', () => {
		const { doc, owner, bob, crew } = setup();
		setSubProfiles(doc, owner, [bob, owner, 'nobody', crew]);
		expect(subProfileUids(doc, owner)).toEqual([crew, bob]);
		setSubProfiles(doc, owner, []);
		expect(doc.owner).not.toHaveProperty('subProfiles');
	});

	it('a play group has none', () => {
		const { doc, bob, crew } = setup();
		setSubProfiles(doc, crew, [bob]);
		expect(subProfileUids(doc, crew)).toEqual([]);
	});

	it("someone removed is nobody's any more", () => {
		const { doc, owner, bob, crew } = setup();
		setSubProfiles(doc, owner, [crew, bob]);
		removePlayGroup(doc, crew);
		expect(doc.owner.subProfiles).toEqual([bob]);
		removePlayer(doc, bob);
		expect(doc.owner).not.toHaveProperty('subProfiles');
	});
});

describe('bookmarks', () => {
	const pawley = {
		kind: 'player' as const,
		uid: '823-HE4-C4C',
		name: 'Pawley',
		iconCardCode: '01004',
		members: []
	};

	it('keeps a link once and removes it', () => {
		const doc = seed();
		addBookmark(doc, { service: 'dr', id: 'a.b', subject: pawley });
		addBookmark(doc, { service: 'dr', id: 'a.b', subject: pawley });
		addBookmark(doc, { service: 'gd', id: 'a.b', subject: pawley });
		expect(doc.bookmarks).toHaveLength(2);
		removeBookmark(doc, 'dr', 'a.b');
		expect(doc.bookmarks.map((b) => b.service)).toEqual(['gd']);
	});

	it('relabels only when the downloaded subject differs', () => {
		const doc = seed();
		addBookmark(doc, { service: 'dr', id: 'a.b', subject: pawley });
		doc.updatedAt = 0;
		relabelBookmark(doc, 'dr', 'a.b', { ...pawley });
		expect(doc.updatedAt).toBe(0);
		relabelBookmark(doc, 'dr', 'a.b', { ...pawley, name: 'Pawley M.' });
		expect(doc.bookmarks[0].subject.name).toBe('Pawley M.');
		expect(doc.updatedAt).toBeGreaterThan(0);
	});
});
