import { describe, expect, it } from 'vitest';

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
	readDatabaseFile,
	setRecordPhoto,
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
	subProfileCodes,
	setDeckTrauma,
	setRecordEndingOnly,
	setRecordLinkedLogs,
	setRecordLogs,
	setManualAchievement,
	setAchievementTracker,
	updateRecordGeneral,
	updateParticipant,
	updatePlayer,
	updatePlayGroup,
	type DatabaseDocument,
	resolvePlayerCount,
	resolveSoloType
} from './document';
import { listData } from './archive-list';
import { DatabaseError } from './errors';
import { resolvedParticipants } from './repository';
import {
	collectPlayerCodes,
	generateUniquePlayerCode,
	normalizePlayerCode,
	PLAYER_CODE_PATTERN
} from './player-code';
import { databaseWithPlayer } from './test-database';

function seed(): DatabaseDocument {
	return databaseWithPlayer({ name: 'Keeper', iconCardCode: '01001' });
}

describe('playerCode', () => {
	it('normalizes and validates the XXX-XXX-XXX format', () => {
		expect(normalizePlayerCode(' abc-2de-fgh ')).toBe('ABC-2DE-FGH');
		expect(normalizePlayerCode('ABC2DEFGH')).toBeNull();
		expect(normalizePlayerCode('ABC-2DE-FG')).toBeNull();
		expect(normalizePlayerCode('ABO-0DE-FGH')).toBeNull(); // O and 0 excluded
	});
});

describe('createEmptyDatabase', () => {
	it('stamps the current format and starts with nobody in it', () => {
		const doc = createEmptyDatabase();
		expect(doc.formatVersion).toBe(DATABASE_FORMAT_VERSION);
		expect(DATABASE_FORMAT_VERSION).toBe(1);
		expect(doc).not.toHaveProperty('owner');
		expect(doc.players).toEqual([]);
		expect(doc.playGroups).toEqual([]);
		expect(doc.campaigns).toEqual([]);
		expect(doc.standalones).toEqual([]);
		expect(doc.bookmarks).toEqual([]);
	});

	it('defaults a missing icon to 01001', () => {
		expect(databaseWithPlayer({ name: 'Nameless' }).players[0].iconCardCode).toBe('01001');
	});
});

describe('player roster', () => {
	it('adds players with their own playerCode', () => {
		const doc = seed();
		const p = addPlayer(doc, { name: 'Ally' });
		expect(doc.players).toHaveLength(2);
		expect(doc.players[0].playerCode).toMatch(PLAYER_CODE_PATTERN);
		expect(p.playerCode).toMatch(PLAYER_CODE_PATTERN);
		expect(p.playerCode).not.toBe(doc.players[0].playerCode);
	});

	it('updatePlayer writes through to participant snapshots (live propagation)', () => {
		const doc = seed();
		const ally = addPlayer(doc, { name: 'Ally', iconCardCode: '02002' });
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		addParticipant(doc, c.id, { playerCode: ally.playerCode, name: 'Ally', iconCardCode: '02002' });
		updatePlayer(doc, ally.playerCode, { name: 'Ally Renamed', iconCardCode: '03003' });
		const snap = findCampaign(doc, c.id)!.participants.find(
			(p) => p.playerCode === ally.playerCode
		)!;
		expect(snap).toMatchObject({ name: 'Ally Renamed', iconCardCode: '03003' });
	});

	it('removePlayer freezes the member as a guest in history (decks kept)', () => {
		const doc = seed();
		const ally = addPlayer(doc, { name: 'Ally', iconCardCode: '02002' });
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		addParticipant(doc, c.id, { playerCode: ally.playerCode, name: 'Ally', iconCardCode: '02002' });
		const deck = addDeck(doc, c.id, {
			ownerCode: ally.playerCode,
			investigator: '01001',
			versions: []
		})!;

		removePlayer(doc, ally.playerCode);

		expect(doc.players).toHaveLength(1);
		const cc = findCampaign(doc, c.id)!;
		// Still a participant — now a frozen guest.
		const part = cc.participants.find((p) => p.playerCode === ally.playerCode)!;
		expect(part).toMatchObject({ name: 'Ally', iconCardCode: '02002' });
		expect(resolveParticipant(doc, part).isGuest).toBe(true);
		// Deck ownership preserved.
		expect(cc.decks.find((d) => d.id === deck.id)!.ownerCode).toBe(ally.playerCode);
	});

	it('removes any player, down to nobody', () => {
		const doc = seed();
		removePlayer(doc, doc.players[0].playerCode);
		expect(doc.players).toEqual([]);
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

	it('lists starred players, then the rest, each in roster order', () => {
		const { doc, ben, dan } = roster();
		setPlayerStarred(doc, dan.playerCode, true);
		setPlayerStarred(doc, ben.playerCode, true);
		expect(names(allPlayers(doc))).toEqual(['Ben', 'Dan', 'Keeper', 'Ann', 'Cat']);
		// The stored roster order is untouched.
		expect(names(doc.players)).toEqual(['Keeper', 'Ann', 'Ben', 'Cat', 'Dan']);
	});

	it('unstarring drops the flag; any player can be starred', () => {
		const { doc, ann } = roster();
		setPlayerStarred(doc, ann.playerCode, true);
		setPlayerStarred(doc, ann.playerCode, false);
		expect('starred' in ann).toBe(false);
		setPlayerStarred(doc, doc.players[0].playerCode, true);
		expect(doc.players[0].starred).toBe(true);
		expect(rosterTier(doc, doc.players[0].playerCode)).toBe(1);
		expect(rosterTier(doc, ann.playerCode)).toBe(2);
		expect(rosterTier(doc, 'nobody')).toBe(3);
	});

	it('stamps the document only on a change', () => {
		const { doc, ann } = roster();
		doc.updatedAt = 0;
		setPlayerStarred(doc, ann.playerCode, false);
		expect(doc.updatedAt).toBe(0);
		setPlayerStarred(doc, ann.playerCode, true);
		expect(doc.updatedAt).toBeGreaterThan(0);
	});

	it("orders a record's players and decks the same way, guests last", () => {
		const { doc, ann, cat } = roster();
		setPlayerStarred(doc, cat.playerCode, true);
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		addOneOffGuest(doc, c.id, { name: 'Guest' });
		for (const p of [ann, cat, doc.players[0]]) {
			addParticipant(doc, c.id, { playerCode: p.playerCode, name: p.name });
			addDeck(doc, c.id, { ownerCode: p.playerCode, investigator: '01001', versions: [] });
		}
		const { players, decks } = resolvedParticipants(doc, findCampaign(doc, c.id)!);
		expect(names(players)).toEqual(['Cat', 'Keeper', 'Ann', 'Guest']);
		expect(decks.map((d) => d.owner?.name)).toEqual(['Cat', 'Keeper', 'Ann']);
	});

	it('puts starred players first in the archive filter, the rest by name', () => {
		const { doc, ann, ben, dan } = roster();
		setPlayerStarred(doc, dan.playerCode, true);
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		for (const p of [ben, ann, dan, doc.players[0]]) addParticipant(doc, c.id, p);
		const { filterOptions } = listData(doc, { page: 1, pageSize: 10, name: '', sort: 'date' });
		expect(names(filterOptions.players)).toEqual(['Dan', 'Ann', 'Ben', 'Keeper']);
	});
});

describe('campaigns', () => {
	it('creates a campaign with nobody in it yet', () => {
		const doc = seed();
		const c = createCampaign(doc, {
			campaignCode: 'the_dunwich_legacy',
			title: 'Dunwich',
			difficulty: 'hard'
		});
		expect(c.difficulty).toBe('hard');
		expect(c.participants).toEqual([]);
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

describe('the player count a record counts as', () => {
	it('is always 1 with one participant, whatever was picked for more', () => {
		for (const setting of ['auto', 'unspecified', 1, 3] as const)
			expect(resolvePlayerCount(setting, 1), String(setting)).toBe(1);
		expect(resolveSoloType(3, 1, false)).toBe('true-solo');
		expect(resolveSoloType('unspecified', 1, true)).toBe('multi-handed');
	});

	it('is the participants up to 4, or what was picked, with any other number of them', () => {
		expect(resolvePlayerCount('auto', 3)).toBe(3);
		expect(resolvePlayerCount('auto', 5)).toBe(4);
		expect(resolvePlayerCount('auto', 0)).toBeNull();
		expect(resolvePlayerCount(3, 4)).toBe(3);
		expect(resolvePlayerCount('unspecified', 2)).toBeNull();
	});
});

describe('participants', () => {
	it('adds a guest by typed playerCode and resolves it as a frozen guest', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const guest = addParticipant(doc, c.id, {
			playerCode: 'abc-2de-fgh',
			name: 'Cassidy',
			iconCardCode: '05005'
		})!;
		expect(guest.playerCode).toBe('ABC-2DE-FGH'); // normalized
		expect(resolveParticipant(doc, guest)).toMatchObject({ name: 'Cassidy', isGuest: true });
	});

	it('adds a one-off guest with a freshly minted playerCode (frozen, never in the roster)', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const guest = addOneOffGuest(doc, c.id, { name: 'Once-a-year Pal', iconCardCode: '05005' })!;
		expect(PLAYER_CODE_PATTERN.test(guest.playerCode)).toBe(true); // a real, unique player code was minted
		expect(doc.players.some((p) => p.playerCode === guest.playerCode)).toBe(false); // not a roster member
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
		const p = addParticipant(doc, c.id, {
			playerCode: ally.playerCode,
			name: 'STALE',
			iconCardCode: '99999'
		})!;
		expect(p.name).toBe('Ally');
		expect(resolveParticipant(doc, p)).toMatchObject({ name: 'Ally', isGuest: false });
	});

	it('rejects an invalid playerCode and is idempotent on re-add', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		expect(addParticipant(doc, c.id, { playerCode: 'nope', name: 'X' })).toBeUndefined();
		addParticipant(doc, c.id, { playerCode: 'abc-2de-fgh', name: 'C' });
		addParticipant(doc, c.id, { playerCode: 'ABC-2DE-FGH', name: 'C again' });
		expect(
			findCampaign(doc, c.id)!.participants.filter((p) => p.playerCode === 'ABC-2DE-FGH')
		).toHaveLength(1);
	});

	it('updateParticipant edits a guest snapshot; removeParticipant orphans their decks', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const g = addParticipant(doc, c.id, {
			playerCode: 'abc-2de-fgh',
			name: 'C',
			iconCardCode: '01001'
		})!;
		const deck = addDeck(doc, c.id, {
			ownerCode: g.playerCode,
			investigator: '01001',
			versions: []
		})!;
		updateParticipant(doc, c.id, g.playerCode, { name: 'Cassidy' });
		expect(
			findCampaign(doc, c.id)!.participants.find((p) => p.playerCode === g.playerCode)!.name
		).toBe('Cassidy');
		removeParticipant(doc, c.id, g.playerCode);
		const cc = findCampaign(doc, c.id)!;
		expect(cc.participants.find((p) => p.playerCode === g.playerCode)).toBeUndefined();
		expect(cc.decks.find((d) => d.id === deck.id)!.ownerCode).toBeNull();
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

	it('Ending only keeps the full log aside and puts it back', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const bag = { key: '__chaos_bag.skull', section: '__chaos_bag', args: [] };
		const note = { key: 'campaign_notes.a', section: 'campaign_notes', args: [] };
		const linked = { key: 'linked.b', section: 'linked', args: [] };
		const ending = { key: 'campaign_notes.won', section: 'campaign_notes', args: [] };
		setRecordLogs(doc, c.id, [bag, note]);
		setRecordLinkedLogs(doc, c.id, [linked]);

		setRecordEndingOnly(doc, c.id, true, [ending]);
		const on = findCampaign(doc, c.id)!;
		expect(on.endingOnly).toBe(true);
		expect(on.logs.map((e) => e.key)).toEqual([bag.key, ending.key]);
		expect(on.linkedLog).toBeUndefined();
		expect(on.fullLog).toEqual({ logs: [note], linkedLog: [linked] });

		setRecordEndingOnly(doc, c.id, false);
		const off = findCampaign(doc, c.id)!;
		expect(off.endingOnly).toBeUndefined();
		expect(off.fullLog).toBeUndefined();
		expect(off.logs.map((e) => e.key)).toEqual([bag.key, note.key]);
		expect(off.linkedLog).toEqual([linked]);
	});

	it('Ending only on an empty log keeps the picked ending when turned off', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const ending = { key: 'campaign_notes.won', section: 'campaign_notes', args: [] };
		setRecordEndingOnly(doc, c.id, true);
		expect(findCampaign(doc, c.id)!.fullLog).toBeUndefined();
		setRecordLogs(doc, c.id, [ending]);
		setRecordEndingOnly(doc, c.id, false);
		expect(findCampaign(doc, c.id)!.logs.map((e) => e.key)).toEqual([ending.key]);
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

	it('keeps a tally or a rule note per achievement, and drops a cleared one', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		setAchievementTracker(doc, c.id, 'gone_fishing', 3);
		setAchievementTracker(doc, c.id, 'bigger_fish', 'attempting');
		expect(findCampaign(doc, c.id)!.achievementTrackers).toEqual({
			gone_fishing: 3,
			bigger_fish: 'attempting'
		});
		setAchievementTracker(doc, c.id, 'gone_fishing', 0);
		setAchievementTracker(doc, c.id, 'bigger_fish', null);
		expect(findCampaign(doc, c.id)!.achievementTrackers).toBeUndefined();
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
	it('adds a deck (sorting versions), assigns owner by playerCode, and removes it', () => {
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
		assignDeckOwner(doc, c.id, deck.id, doc.players[0].playerCode);
		expect(findCampaign(doc, c.id)!.decks[0].ownerCode).toBe(doc.players[0].playerCode);
		removeDeck(doc, c.id, deck.id);
		expect(findCampaign(doc, c.id)!.decks).toHaveLength(0);
	});

	it('assigning a roster owner who is not yet a participant adds them', () => {
		const doc = seed();
		const ally = addPlayer(doc, { name: 'Ally' });
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const deck = addDeck(doc, c.id, { investigator: '01001', versions: [] })!;
		assignDeckOwner(doc, c.id, deck.id, ally.playerCode);
		expect(
			findCampaign(doc, c.id)!.participants.some((p) => p.playerCode === ally.playerCode)
		).toBe(true);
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

describe('play groups', () => {
	it('creates a group with a unique playerCode and sanitized members (roster-only, deduped, ordered)', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, {
			name: 'Crew',
			memberCodes: [bob.playerCode, bob.playerCode, 'ZZZ-2DE-FGH', doc.players[0].playerCode]
		});
		expect(g.playerCode).toMatch(PLAYER_CODE_PATTERN);
		// duplicate dropped, non-roster player code dropped, original order preserved
		expect(g.memberCodes).toEqual([bob.playerCode, doc.players[0].playerCode]);
		expect(findPlayGroup(doc, g.playerCode)).toBe(g);
	});

	it('updates a group name + membership and removes a group', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, { name: 'Crew' });
		updatePlayGroup(doc, g.playerCode, { name: 'Tuesday Crew', memberCodes: [bob.playerCode] });
		expect(findPlayGroup(doc, g.playerCode)).toMatchObject({
			name: 'Tuesday Crew',
			memberCodes: [bob.playerCode]
		});
		removePlayGroup(doc, g.playerCode);
		expect(findPlayGroup(doc, g.playerCode)).toBeUndefined();
	});

	it('strips a removed player from every group membership', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, {
			name: 'Crew',
			memberCodes: [doc.players[0].playerCode, bob.playerCode]
		});
		removePlayer(doc, bob.playerCode);
		expect(findPlayGroup(doc, g.playerCode)!.memberCodes).toEqual([doc.players[0].playerCode]);
	});

	it('shares one playerCode namespace: generateUniquePlayerCode avoids owner, players AND groups', () => {
		const doc = seed();
		const bob = addPlayer(doc, { name: 'Bob' });
		const g = createPlayGroup(doc, { name: 'Crew' });
		const taken = collectPlayerCodes(doc);
		expect(taken.has(doc.players[0].playerCode)).toBe(true);
		expect(taken.has(bob.playerCode)).toBe(true);
		expect(taken.has(g.playerCode)).toBe(true);
		const fresh = generateUniquePlayerCode(doc);
		expect(taken.has(fresh)).toBe(false);
	});
});

describe('sub-profiles', () => {
	const setup = () => {
		const doc = databaseWithPlayer({ name: 'Owner' });
		const bob = addPlayer(doc, { name: 'Bob' });
		const crew = createPlayGroup(doc, {
			name: 'Crew',
			memberCodes: [doc.players[0].playerCode, bob.playerCode]
		});
		return { doc, owner: doc.players[0].playerCode, bob: bob.playerCode, crew: crew.playerCode };
	};

	it('offers a player the play groups, then everyone else', () => {
		const { doc, owner, bob, crew } = setup();
		expect(subProfileChoices(doc, owner)).toEqual([crew, bob]);
		expect(subProfileChoices(doc, bob)).toEqual([crew, owner]);
	});

	it('keeps those offered, in their order, and forgets an empty pick', () => {
		const { doc, owner, bob, crew } = setup();
		setSubProfiles(doc, owner, [bob, owner, 'nobody', crew]);
		expect(subProfileCodes(doc, owner)).toEqual([crew, bob]);
		setSubProfiles(doc, owner, []);
		expect(doc.players[0]).not.toHaveProperty('subProfiles');
	});

	it('a play group hosts them too, never itself', () => {
		const { doc, owner, bob, crew } = setup();
		const other = createPlayGroup(doc, { name: 'Other', memberCodes: [bob] }).playerCode;
		expect(subProfileChoices(doc, crew)).toEqual([other, owner, bob]);
		setSubProfiles(doc, crew, [crew, bob, other]);
		expect(subProfileCodes(doc, crew)).toEqual([other, bob]);
		removePlayGroup(doc, other);
		expect(subProfileCodes(doc, crew)).toEqual([bob]);
		removePlayer(doc, bob);
		expect(doc.playGroups[0]).not.toHaveProperty('subProfiles');
	});

	it("someone removed is nobody's any more", () => {
		const { doc, owner, bob, crew } = setup();
		setSubProfiles(doc, owner, [crew, bob]);
		removePlayGroup(doc, crew);
		expect(doc.players[0].subProfiles).toEqual([bob]);
		removePlayer(doc, bob);
		expect(doc.players[0]).not.toHaveProperty('subProfiles');
	});
});

describe('bookmarks', () => {
	const pawley = {
		kind: 'player' as const,
		playerCode: '823-HE4-C4C',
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

describe("a deck's trauma, death and insanity", () => {
	it('keeps only what it holds, and clears when nothing is left', () => {
		const doc = createEmptyDatabase();
		const c = createCampaign(doc, { campaignCode: 'notz', title: 'Night' });
		const deck = addDeck(doc, c.id, { ownerCode: null, investigator: '01001', versions: [] })!;
		setDeckTrauma(doc, c.id, deck.id, { physical: 2, mental: 0, end: 'killed' });
		expect(findCampaign(doc, c.id)!.decks[0].trauma).toEqual({ physical: 2, end: 'killed' });

		setDeckTrauma(doc, c.id, deck.id, { physical: -1, mental: 1.7, end: 'lost' as never });
		expect(findCampaign(doc, c.id)!.decks[0].trauma).toEqual({ mental: 1 });

		setDeckTrauma(doc, c.id, deck.id, { physical: 0, mental: 0 });
		expect(findCampaign(doc, c.id)!.decks[0]).not.toHaveProperty('trauma');
	});
});

describe('photos in the .ahlifedb', () => {
	it('reads the photos apart from the document, keeping only those a record has', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		const lost = createCampaign(doc, { campaignCode: 'x', title: 'Lost' });
		setRecordPhoto(doc, c.id, 'a');
		setRecordPhoto(doc, lost.id, 'gone');
		const file = JSON.parse(JSON.stringify({ ...doc, attachments: { a: 'QUJD', stray: 'WFla' } }));
		const { doc: read, attachments } = readDatabaseFile(file);
		expect(attachments).toEqual({ a: 'QUJD' });
		expect('attachments' in read).toBe(false);
		expect(findCampaign(read, c.id)!.photo).toBe('a');
		expect(findCampaign(read, lost.id)!.photo).toBeUndefined();
	});

	it('refuses a file without its photos map', () => {
		expect(() => readDatabaseFile(JSON.parse(JSON.stringify(seed())))).toThrow(
			expect.objectContaining({ code: 'database-unrecognized' })
		);
	});

	it('gives back the photo it replaced or took off', () => {
		const doc = seed();
		const c = createCampaign(doc, { campaignCode: 'x', title: 'T' });
		expect(setRecordPhoto(doc, c.id, 'a')).toBeUndefined();
		expect(setRecordPhoto(doc, c.id, 'b')).toBe('a');
		expect(setRecordPhoto(doc, c.id, null)).toBe('b');
		expect(findCampaign(doc, c.id)!.photo).toBeUndefined();
	});
});
