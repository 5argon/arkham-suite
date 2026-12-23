import { describe, expect, it } from 'vitest';
import { getCampaignLog, outcomeSignals } from '@5argon/arkham-campaign-data';

import {
	DEFAULT_PROFILE_SETTINGS,
	type ProfileSettings
} from '$lib/campaign/profile/profile-settings';
import {
	addDeck,
	addFreeDecks,
	addParticipant,
	addPlayer,
	createCampaign,
	createPlayGroup,
	createStandalone,
	setAchievementTracker,
	setDeckTrauma,
	setManualAchievement,
	setRecordLogs,
	updateFreeDeck,
	updateRecordGeneral
} from './document';
import { makeCompiledProfileFile } from './compiled-profile';
import { ACCOUNT_SUBJECT } from './profile-cache';
import { standalonesToEntries } from '$lib/campaign/records/recorded-state';
import { buildSubjectPayload, segmentSignatures } from './profile-local';
import { soloSubjectKey } from '$lib/profile/play-mode';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { databaseWithPlayer } from './test-database';

/** One AhdbDeck version JSON with the given in-play slots. */
function version(slots: Record<string, number>) {
	return [{ sequenceIndex: 0, ahdbJson: JSON.stringify({ slots }) }];
}

/**
 * Players Anna (A) and Bob (B). Campaign C1: only A, with A's deck
 * (card 01021). Campaign C2: A + B, with B's deck (card 01088).
 */
function build() {
	const doc = databaseWithPlayer({ name: 'Anna' });
	const anna = doc.players[0];
	const bob = addPlayer(doc, { name: 'Bob' });
	const c1 = createCampaign(doc, { campaignCode: 'notz', title: 'C1' });
	addParticipant(doc, c1.id, anna);
	addDeck(doc, c1.id, {
		ownerCode: doc.players[0].playerCode,
		investigator: '01001',
		versions: version({ '01021': 2 })
	});
	const c2 = createCampaign(doc, { campaignCode: 'notz', title: 'C2' });
	addParticipant(doc, c2.id, anna);
	addParticipant(doc, c2.id, { playerCode: bob.playerCode, name: 'Bob', iconCardCode: '01001' });
	addDeck(doc, c2.id, {
		ownerCode: bob.playerCode,
		investigator: '01002',
		versions: version({ '01088': 1 })
	});
	return { doc, aCode: doc.players[0].playerCode, bCode: bob.playerCode, c1, c2 };
}

describe('subject-scoped payloads', () => {
	it('the account subject sees every campaign and every deck', () => {
		const { doc } = build();
		const p = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(p.campaigns).toHaveLength(2);
		expect(p.cardsInPlay['01021']).toBe(1);
		expect(p.cardsInPlay['01088']).toBe(1);
	});

	it('a player sees only campaigns they were in, and only their own decks', () => {
		const { doc, aCode, bCode } = build();

		const a = buildSubjectPayload(doc, aCode);
		expect(a.campaigns).toHaveLength(2); // A is in C1 and C2
		expect(a.cardsInPlay['01021']).toBe(1); // A's deck
		expect(a.cardsInPlay['01088']).toBeUndefined(); // B's deck excluded
		expect(a.summary).toMatchObject({ investigatorsPlayed: 1, cardsPlayed: 1 });

		const b = buildSubjectPayload(doc, bCode);
		expect(b.campaigns).toHaveLength(1); // B is only in C2
		expect(b.cardsInPlay['01088']).toBe(1);
		expect(b.cardsInPlay['01021']).toBeUndefined();
	});

	it('a play group unions its members; an unknown subject is empty', () => {
		const { doc, aCode, bCode } = build();
		const group = createPlayGroup(doc, { name: 'Crew', memberCodes: [aCode, bCode] });

		const g = buildSubjectPayload(doc, group.playerCode);
		expect(g.campaigns).toHaveLength(2);
		expect(g.cardsInPlay['01021']).toBe(1);
		expect(g.cardsInPlay['01088']).toBe(1);

		const empty = buildSubjectPayload(doc, 'ZZZ-2DE-FGH');
		expect(empty.campaigns).toHaveLength(0);
		expect(empty.cardsInPlay).toEqual({});
	});
});

describe('baked subject identity (renders the header without the live doc)', () => {
	it('bakes account / player / group / unknown identity into the payload', () => {
		const { doc, aCode, bCode } = build();
		const group = createPlayGroup(doc, { name: 'Crew', memberCodes: [aCode, bCode] });

		const account = buildSubjectPayload(doc, ACCOUNT_SUBJECT).subject;
		expect(account).toMatchObject({
			kind: 'account',
			playerCode: ACCOUNT_SUBJECT,
			name: 'Everyone'
		});

		const player = buildSubjectPayload(doc, bCode).subject;
		expect(player).toMatchObject({ kind: 'player', playerCode: bCode, name: 'Bob' });

		const g = buildSubjectPayload(doc, group.playerCode).subject;
		expect(g).toMatchObject({ kind: 'group', playerCode: group.playerCode, name: 'Crew' });
		expect(g.members.map((mem) => mem.name)).toEqual(['Anna', 'Bob']);
		expect(g.iconCardCode).toBeNull();

		const unknown = buildSubjectPayload(doc, 'ZZZ-2DE-FGH').subject;
		expect(unknown.kind).toBe('unknown');
	});
});

describe('displayInProfile gates campaign existence, never statistics', () => {
	it('a Hidden campaign drops from the calendar + campaigns list but still aggregates stats', () => {
		const { doc, c1 } = build();
		const before = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(before.campaigns).toHaveLength(2);
		expect(before.calendar).toHaveLength(2);
		expect(before.cardsInPlay['01021']).toBe(1); // c1's deck card

		updateRecordGeneral(doc, c1.id, { displayInProfile: 'hidden' });
		const after = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(after.campaigns.map((c) => c.id)).not.toContain(c1.id); // existence hidden
		expect(after.calendar.find((e) => e.campaignId === c1.id)).toBeUndefined();
		expect(after.cardsInPlay['01021']).toBe(1); // …but stats still count it
	});

	it("a Hidden campaign's decks still name it, without its title, as a stripped name does", () => {
		const { doc, c1 } = build();
		const deckOf = (p: ProfilePayload) => p.deckHistory.find((d) => d.investigator === '01001');
		expect(deckOf(buildSubjectPayload(doc, ACCOUNT_SUBJECT))?.campaign?.title).toBe('C1');

		updateRecordGeneral(doc, c1.id, { displayInProfile: 'hidden' });
		const deck = deckOf(buildSubjectPayload(doc, ACCOUNT_SUBJECT));
		expect(deck?.campaign).toMatchObject({ title: null, campaignCode: 'notz' });
		expect(deck?.cards.length).toBeGreaterThan(0);
	});

	it('a visibility edit invalidates ONLY the meta signature, and the log sheets while shown', () => {
		const { doc, c1 } = build();
		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, showLogSheets: false });
		const s0 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		updateRecordGeneral(doc, c1.id, { displayInProfile: 'hidden' });
		const s1 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(s1.meta).not.toBe(s0.meta);
		expect(s1.cards).toBe(s0.cards);
		expect(s1.logs).toBe(s0.logs);

		// A hidden campaign's log sheet leaves the logs segment.
		doc.profileSettings = JSON.stringify(DEFAULT_PROFILE_SETTINGS);
		const s2 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		updateRecordGeneral(doc, c1.id, { displayInProfile: 'visible' });
		expect(segmentSignatures(doc, ACCOUNT_SUBJECT).logs).not.toBe(s2.logs);
	});
});

describe('a draft feeds no statistic', () => {
	it('a draft campaign is not listed and leaves the logs and cards segments alone', () => {
		const { doc, c1 } = build();
		setRecordLogs(doc, c1.id, [{ key: 'k', section: 's', args: [{ type: 'number', value: '1' }] }]);
		const before = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(before.summary.campaignPlays).toBe(2);
		expect(before.deckHistory).toHaveLength(2);

		const s0 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		updateRecordGeneral(doc, c1.id, { draft: true });
		const s1 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(s1.logs).not.toBe(s0.logs);

		const after = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(after.campaigns.find((c) => c.id === c1.id)).toBeUndefined();
		expect(after.summary.campaignPlays).toBe(1);
		expect(after.winLossRecord.reduce((n, r) => n + r.plays, 0)).toBe(1);
		expect(after.deckHistory).toHaveLength(1);
		expect(after.cardsInPlay['01021']).toBeUndefined();
	});
});

describe('customizable upgrades follow the play dates', () => {
	/** A deck that ran Hunter's Armor with its first option unlocked. */
	const armored = () => [
		{
			sequenceIndex: 0,
			ahdbJson: JSON.stringify({
				slots: { '09021': 1 },
				meta: JSON.stringify({ cus_09021: '0|1' })
			})
		}
	];

	it('a date edit reorders the most recent investigators without touching the cards signature', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const c1 = createCampaign(doc, { campaignCode: 'notz', title: 'C1' });
		addDeck(doc, c1.id, {
			ownerCode: doc.players[0].playerCode,
			investigator: '01001',
			versions: armored()
		});
		const c2 = createCampaign(doc, { campaignCode: 'notz', title: 'C2' });
		addDeck(doc, c2.id, {
			ownerCode: doc.players[0].playerCode,
			investigator: '01002',
			versions: armored()
		});
		updateRecordGeneral(doc, c1.id, { finishDate: 2_000 });
		updateRecordGeneral(doc, c2.id, { finishDate: 1_000 });

		const option = () =>
			buildSubjectPayload(doc, ACCOUNT_SUBJECT).customizableUsage['09021'].options['0'];
		expect(option()).toEqual({ count: 2, recent: ['01001', '01002'] });

		const before = segmentSignatures(doc, ACCOUNT_SUBJECT);
		updateRecordGeneral(doc, c2.id, { finishDate: 3_000 });
		expect(segmentSignatures(doc, ACCOUNT_SUBJECT).cards).toBe(before.cards);
		expect(option()).toEqual({ count: 2, recent: ['01002', '01001'] });
	});
});

describe('whose deck it is', () => {
	it('names the member in a group profile only', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const bea = addPlayer(doc, { name: 'Bea' });
		const group = createPlayGroup(doc, {
			name: 'Pair',
			memberCodes: [doc.players[0].playerCode, bea.playerCode]
		});
		const c = createCampaign(doc, { campaignCode: 'notz', title: 'C1' });
		addDeck(doc, c.id, { ownerCode: bea.playerCode, investigator: '01001', versions: [] });
		updateRecordGeneral(doc, c.id, { finishDate: 1_000 });

		const payload = buildSubjectPayload(doc, group.playerCode);
		const { member } = payload.deckHistory[0];
		expect(payload.subject.members[member!].name).toBe('Bea');
		for (const key of [ACCOUNT_SUBJECT, bea.playerCode])
			expect(buildSubjectPayload(doc, key).deckHistory[0].member).toBeUndefined();
	});
});

describe('stripping names and dates', () => {
	/** A listed campaign and a free deck whose names appear nowhere else, under these settings. */
	const profile = (settings: Partial<ProfileSettings>) => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const named = (name: string) => [
			{
				sequenceIndex: 0,
				ahdbJson: JSON.stringify({ name, slots: { '01021': 1, '01088': 2 } })
			}
		];
		const c = createCampaign(doc, { campaignCode: 'notz', title: 'Zebra Campaign' });
		addDeck(doc, c.id, {
			ownerCode: doc.players[0].playerCode,
			investigator: '01001',
			versions: named('Zebra Deck')
		});
		updateRecordGeneral(doc, c.id, { finishDate: 1_000 });
		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, ...settings });
		const payload = buildSubjectPayload(doc, doc.players[0].playerCode);
		const file = makeCompiledProfileFile({ payload: payload }, '');
		return { screen: JSON.stringify(payload), file: JSON.stringify(file) };
	};

	it('takes nothing out by default', () => {
		const { screen, file } = profile({});
		for (const json of [screen, file]) {
			expect(json).toContain('Zebra Campaign');
			expect(json).toContain('Zebra Deck');
		}
	});

	it('takes each kind out of the file alone, and keeps them in private when asked', () => {
		const campaigns = profile({ stripCampaignNames: true, stripOnlyOnCompile: true });
		expect(campaigns.file).not.toContain('Zebra Campaign');
		expect(campaigns.file).toContain('Zebra Deck');
		expect(campaigns.screen).toContain('Zebra Campaign');
		const decks = profile({ stripDeckNames: true, stripOnlyOnCompile: true });
		expect(decks.file).not.toContain('Zebra Deck');
		expect(decks.file).toContain('Zebra Campaign');
		expect(decks.screen).toContain('Zebra Deck');
	});

	it('takes them out of the private profiles too, unless asked not to', () => {
		const both = profile({ stripCampaignNames: true, stripDeckNames: true });
		expect(both.screen).not.toContain('Zebra');
		expect(both.file).not.toContain('Zebra');
		// On its own it strips nothing.
		expect(profile({ stripOnlyOnCompile: true }).screen).toContain('Zebra Deck');
	});

	it('takes the decks behind a count out of the file', () => {
		const { doc, c1, aCode } = build();
		updateRecordGeneral(doc, c1.id, { finishDate: 1_000 });
		const payloadWith = (settings: Partial<ProfileSettings>) => {
			doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, ...settings });
			return buildSubjectPayload(doc, aCode);
		};
		const fileOf = (p: ProfilePayload) =>
			makeCompiledProfileFile({ payload: p }, '').profile as unknown as ProfilePayload;
		expect(fileOf(payloadWith({})).deckHistory.some((d) => d.cards.length)).toBe(true);

		const hidden = payloadWith({ showCountedDecks: false });
		const file = fileOf(hidden);
		expect(
			file.deckHistory.every(
				(d) => !d.cards.length && !d.weaknesses && !d.checks && !d.customized && !d.access
			)
		).toBe(true);
		expect(file.insightDecks.every((d) => !d.id)).toBe(true);
		// The counts stay.
		expect(file.cardStats).toEqual(hidden.cardStats);
	});

	it('lists the campaigns behind a count, and takes them out of the file when asked', () => {
		const { doc, c1, c2, aCode } = build();
		const loss = outcomeSignals(getCampaignLog('notz')!).loss[0];
		for (const c of [c1, c2])
			setRecordLogs(doc, c.id, [
				{ key: loss, section: loss.slice(0, loss.indexOf('.')), args: [] }
			]);
		const payloadWith = (settings: Partial<ProfileSettings>) => {
			doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, ...settings });
			return buildSubjectPayload(doc, aCode);
		};
		/** Every tally's plays, wherever it is. */
		const playLists = (value: unknown, into: number[][] = []): number[][] => {
			if (!value || typeof value !== 'object') return into;
			if ('byDifficulty' in value && 'plays' in value && Array.isArray(value.plays))
				into.push(value.plays as number[]);
			for (const v of Object.values(value)) playLists(v, into);
			return into;
		};
		const shown = payloadWith({});
		expect([...shown.playIds].sort()).toEqual([c1.id, c2.id].sort());
		const lists = playLists(shown);
		expect(lists.length).toBeGreaterThan(0);
		expect(lists.flat().every((i) => i < shown.playIds.length)).toBe(true);
		expect(lists.some((l) => l.length === 2)).toBe(true);

		const fileOf = (p: ProfilePayload) =>
			makeCompiledProfileFile({ payload: p }, '').profile as unknown as ProfilePayload;
		const hidden = fileOf(payloadWith({ showCountedPlays: false }));
		expect(hidden.playIds).toEqual([]);
		expect(playLists(hidden)).toEqual([]);
		// The counts stay.
		const noPlays = (p: ProfilePayload) =>
			JSON.parse(
				JSON.stringify(p.scenarios, (k, v) =>
					k === 'playIndex' || (k === 'plays' && Array.isArray(v)) ? undefined : v
				)
			);
		expect(hidden.scenarios).toEqual(noPlays(fileOf(shown)));
	});

	it('lists a Return To play behind the counts it joins', () => {
		const { doc, c1, aCode } = build();
		const rt = createCampaign(doc, { campaignCode: 'rtnotz', title: 'RT' });
		addParticipant(doc, rt.id, doc.players[0]);
		for (const [c, code] of [
			[c1, 'notz'],
			[rt, 'rtnotz']
		] as const) {
			const loss = outcomeSignals(getCampaignLog(code)!).loss[0];
			setRecordLogs(doc, c.id, [
				{ key: loss, section: loss.slice(0, loss.indexOf('.')), args: [] }
			]);
		}
		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, combineReturnTo: true });
		const p = buildSubjectPayload(doc, aCode);
		const rtIndex = p.playIds.indexOf(rt.id);
		expect(rtIndex).toBeGreaterThanOrEqual(0);
		const listed = (value: unknown): boolean => {
			if (!value || typeof value !== 'object') return false;
			const plays = (value as { plays?: unknown }).plays;
			if ('byDifficulty' in value && Array.isArray(plays) && plays.includes(rtIndex)) return true;
			return Object.values(value).some(listed);
		};
		expect(listed(p.campaignBespoke)).toBe(true);
	});

	it('keeps only the order of the dates', () => {
		const { doc, c1, c2, aCode } = build();
		const [early, late] = [1_500_000_000_000, 1_700_000_000_000];
		updateRecordGeneral(doc, c1.id, { finishDate: late });
		updateRecordGeneral(doc, c2.id, { startDate: early, finishDate: late + 1 });
		const payloadWith = (settings: Partial<ProfileSettings>) => {
			doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, ...settings });
			return buildSubjectPayload(doc, aCode);
		};

		const real = payloadWith({ dateDetail: 'none', stripOnlyOnCompile: true });
		expect(real.dateDetail).toBeUndefined();
		expect(JSON.stringify(real)).toContain(String(late));

		const places = (p: ProfilePayload) =>
			p.campaigns.map((c) => [c.id, c.startDate, c.finishDate]).sort();
		const file = makeCompiledProfileFile({ payload: real }, '')
			.profile as unknown as ProfilePayload;
		const screen = payloadWith({ dateDetail: 'none' });
		for (const p of [file, screen]) {
			expect(p.dateDetail).toBe('none');
			expect(places(p)).toEqual(
				[
					[c1.id, null, 2],
					[c2.id, 1, 3]
				].sort()
			);
			// No timestamp is left anywhere, and no deck keeps the number its site gave it.
			expect(JSON.stringify(p)).not.toMatch(/[:[,]\d{10,}[,\]}]/);
			expect(p.deckHistory.every((d) => /^deck-\d+$/.test(d.id))).toBe(true);
		}
		// Stripping what is already stripped changes nothing.
		expect(makeCompiledProfileFile({ payload: screen }, '').profile).toEqual({
			...file,
			settings: screen.settings
		});
	});
});

describe('keeping only the month or the year of the dates', () => {
	/** Three plays: two in March 2024, a day apart and listed out of order, and one in July 2025. */
	const payloadWith = (settings: Partial<ProfileSettings>) => {
		const { doc, c1, c2, aCode } = build();
		const c3 = createCampaign(doc, { campaignCode: 'dwl', title: 'C3' });
		addParticipant(doc, c3.id, doc.players[0]);
		updateRecordGeneral(doc, c1.id, { finishDate: new Date(2024, 2, 15).getTime() });
		updateRecordGeneral(doc, c2.id, { finishDate: new Date(2024, 2, 14).getTime() });
		updateRecordGeneral(doc, c3.id, { finishDate: new Date(2025, 6, 9).getTime() });
		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, ...settings });
		const p = buildSubjectPayload(doc, aCode);
		const file = makeCompiledProfileFile({ payload: p }, '').profile as unknown as ProfilePayload;
		const finish = (id: string) => file.campaigns.find((c) => c.id === id)!.finishDate!;
		return { file, c1: finish(c1.id), c2: finish(c2.id), c3: finish(c3.id) };
	};
	/** A date as year and month (0-based), read in UTC as any clock reads them. */
	const ym = (ms: number) => [new Date(ms).getUTCFullYear(), new Date(ms).getUTCMonth()];

	it('moves each date to the start of its month, keeping the order', () => {
		const { file, c1, c2, c3 } = payloadWith({ dateDetail: 'month' });
		expect(file.dateDetail).toBe('month');
		expect([ym(c2), ym(c1), ym(c3)]).toEqual([
			[2024, 2],
			[2024, 2],
			[2025, 6]
		]);
		expect(c2).toBeLessThan(c1);
		expect(c1 - c2).toBeLessThan(1000);
		expect(new Date(c3).getUTCDate()).toBe(1);
	});

	it('moves each date to the start of its year, keeping the order', () => {
		const { file, c1, c2, c3 } = payloadWith({ dateDetail: 'year' });
		expect(file.dateDetail).toBe('year');
		expect([ym(c2), ym(c1), ym(c3)]).toEqual([
			[2024, 0],
			[2024, 0],
			[2025, 0]
		]);
		expect(c2).toBeLessThan(c1);
		// The decks lose the numbers their site gave them, which would tell the day.
		expect(file.deckHistory.every((d) => /^deck-\d+$/.test(d.id))).toBe(true);
	});

	it('keeps the whole date by default', () => {
		const { file, c1 } = payloadWith({});
		expect(file.dateDetail).toBeUndefined();
		expect(c1).toBe(new Date(2024, 2, 15).getTime());
	});
});

describe('segment signatures (partial-recompute change detection)', () => {
	it('a date-only edit changes meta + logs (per-play dates feed the logs widgets) but NOT cards', () => {
		const { doc, c1 } = build();
		const s0 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		updateRecordGeneral(doc, c1.id, { finishDate: 1_700_000_000_000 });
		const s1 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(s1.meta).not.toBe(s0.meta);
		expect(s1.logs).not.toBe(s0.logs);
		expect(s1.cards).toBe(s0.cards);
	});

	it('a deck edit changes cards + logs (decks scope the subject) but NOT meta', () => {
		const { doc, c2, aCode } = build();
		const s0 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		addDeck(doc, c2.id, {
			ownerCode: aCode,
			investigator: '01001',
			versions: version({ '01030': 1 })
		});
		const s1 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(s1.cards).not.toBe(s0.cards);
		expect(s1.logs).not.toBe(s0.logs);
		expect(s1.meta).toBe(s0.meta);
	});

	it('a participant or a decklist edit changes logs: both scope what the logs segment reads', () => {
		const { doc, c1, bCode } = build();
		const s0 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		addParticipant(doc, c1.id, { playerCode: bCode, name: 'Bob', iconCardCode: '01001' });
		const s1 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(s1.logs).not.toBe(s0.logs);

		// The Core-Set purist feat reads the lists.
		doc.campaigns[0].decks[0].versions = version({ '02020': 1 });
		expect(segmentSignatures(doc, ACCOUNT_SUBJECT).logs).not.toBe(s1.logs);
	});

	it('a log edit changes logs + meta (calendar state is log-derived) but NOT cards', () => {
		const { doc, c1 } = build();
		const s0 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		setRecordLogs(doc, c1.id, [{ key: 'k', section: 's', args: [{ type: 'number', value: '1' }] }]);
		const s1 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(s1.logs).not.toBe(s0.logs);
		expect(s1.meta).not.toBe(s0.meta);
		expect(s1.cards).toBe(s0.cards);
	});
});

describe('free decks (recorded without a campaign)', () => {
	it('count toward their owner and the account, never toward another player', () => {
		const { doc, aCode, bCode } = build();
		addFreeDecks(doc, aCode, [{ investigator: '01003', versions: version({ '01039': 1 }) }]);

		expect(buildSubjectPayload(doc, aCode).cardsInPlay['01039']).toBe(1);
		expect(buildSubjectPayload(doc, ACCOUNT_SUBJECT).cardsInPlay['01039']).toBe(1);
		expect(buildSubjectPayload(doc, bCode).cardsInPlay['01039']).toBeUndefined();
	});

	it('join the deck history with their own date and no campaign or outcome', () => {
		const { doc, aCode } = build();
		const [free] = addFreeDecks(doc, aCode, [
			{ investigator: '01003', versions: version({ '01039': 1 }), date: 1_600_000_000_000 }
		]);
		const p = buildSubjectPayload(doc, aCode);
		const entry = p.deckHistory.find((d) => d.id === free.id);
		expect(entry).toMatchObject({
			source: 'detached',
			campaignId: null,
			date: 1_600_000_000_000,
			campaign: null,
			outcome: null
		});
		expect(entry).not.toHaveProperty('trauma');
		const career = p.investigatorCareers.find((c) => c.code === '01003');
		expect(career).toMatchObject({ decks: 1 });
		expect(p.usedOnce['01039']).toBeUndefined();
	});

	it('an investigator played without a deck adds a play and no card figure', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		addFreeDecks(doc, doc.players[0].playerCode, [
			{ investigator: '01001', versions: [] },
			{ investigator: '01001', versions: [] }
		]);
		const p = buildSubjectPayload(doc, doc.players[0].playerCode);
		expect(p.investigatorCareers.find((c) => c.code === '01001')?.decks).toBe(2);
		expect(p.cardsInPlay).toEqual({});
		expect(p.summary.investigatorsPlayed).toBe(1);
		// No decklist says nothing about which cards it could have used.
		for (const insight of Object.values(p.eligibilityInsights)) expect(insight.canUse).toBe(0);
	});

	it('a free deck edit changes only the cards signature', () => {
		const { doc, aCode } = build();
		const [free] = addFreeDecks(doc, aCode, [{ investigator: '01003', versions: [] }]);
		const s0 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		updateFreeDeck(doc, free.id, { date: 1_700_000_000_000 });
		const s1 = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(s1.cards).not.toBe(s0.cards);
		expect(s1.meta).toBe(s0.meta);
		expect(s1.logs).toBe(s0.logs);
	});
});

describe('solo plays', () => {
	// C1 has Anna alone: a solo play. C2 has Anna and Bob.
	const solo = (over: Partial<ProfileSettings> = {}) =>
		JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, separateSolo: true, ...over });

	it("a player's solo play view counts only their solo plays and the decks of those", () => {
		const { doc, aCode, c1 } = build();
		addFreeDecks(doc, aCode, [{ investigator: '01003', versions: version({ '01039': 1 }) }]);
		doc.profileSettings = solo();
		const view = buildSubjectPayload(doc, soloSubjectKey(aCode));
		expect(view.soloView).toBe(true);
		expect(view.subject).toMatchObject({ kind: 'player', playerCode: aCode });
		expect(view.campaigns.map((c) => c.id)).toEqual([c1.id]);
		expect(view.cardsInPlay['01021']).toBe(1);
		// A free deck was played by no known count of players.
		expect(view.cardsInPlay['01039']).toBeUndefined();
	});

	it('solo plays still count everywhere else, until they are kept to the solo play view', () => {
		const { doc, aCode, c2 } = build();
		doc.profileSettings = solo();
		const main = buildSubjectPayload(doc, aCode);
		expect(main.soloView).toBe(false);
		expect(main.campaigns).toHaveLength(2);
		expect(main.cardsInPlay['01021']).toBe(1);

		doc.profileSettings = solo({ excludeSoloFromMain: true });
		for (const key of [aCode, ACCOUNT_SUBJECT]) {
			const p = buildSubjectPayload(doc, key);
			expect(p.campaigns.map((c) => c.id)).toEqual([c2.id]);
			expect(p.cardsInPlay['01021']).toBeUndefined();
		}
		expect(buildSubjectPayload(doc, soloSubjectKey(aCode)).cardsInPlay['01021']).toBe(1);
	});

	it('a multi-handed solo is solo, but not true solo', () => {
		const { doc, aCode, c1 } = build();
		doc.profileSettings = solo({ separateTrueSolo: true });
		const soloKey = soloSubjectKey(aCode);
		const trueKey = soloSubjectKey(aCode, 'trueSolo');
		expect(buildSubjectPayload(doc, trueKey).campaigns.map((c) => c.id)).toEqual([c1.id]);

		updateRecordGeneral(doc, c1.id, { multiHanded: true });
		expect(buildSubjectPayload(doc, soloKey).campaigns.map((c) => c.id)).toEqual([c1.id]);
		const trueSolo = buildSubjectPayload(doc, trueKey);
		expect(trueSolo.soloView).toBe(true);
		expect(trueSolo.campaigns).toEqual([]);
		expect(trueSolo.cardsInPlay['01021']).toBeUndefined();
	});

	it('lists every tracked campaign among the achievements, played or not, by chapter in order', () => {
		const { doc, aCode } = build();
		doc.profileSettings = solo();
		// Anna played no solo campaign but the Night of the Zealot, which is solo.
		const families = buildSubjectPayload(doc, soloSubjectKey(aCode)).achievements.families;
		expect(families.length).toBeGreaterThan(10);
		expect(families[0]).toMatchObject({ family: 'notz', group: 'chapterOne' });
		expect(families.find((f) => f.family === 'dwl')).toMatchObject({ earned: 0 });
		const groups = families.map((f) => f.group);
		expect(groups.indexOf('chapterTwo')).toBeGreaterThan(groups.lastIndexOf('chapterOne'));
	});

	it('the play mode is part of every signature', () => {
		const { doc, aCode } = build();
		doc.profileSettings = solo();
		const main = segmentSignatures(doc, aCode);
		const view = segmentSignatures(doc, soloSubjectKey(aCode));
		expect(view.meta).not.toBe(main.meta);
		expect(view.logs).not.toBe(main.logs);
		expect(view.cards).not.toBe(main.cards);
	});
});

describe('untracked standalones', () => {
	it('hide the Standalones section, but not their rewards or their decks', () => {
		const { doc, aCode } = build();
		const sa = createStandalone(doc, {
			source: 'pack',
			campaignCode: 'side',
			scenario: 'curse_of_the_rougarou',
			title: 'Rougarou'
		});
		addParticipant(doc, sa.id, doc.players[0]);
		addDeck(doc, sa.id, {
			ownerCode: aCode,
			investigator: '01001',
			versions: version({ '01039': 1 })
		});
		const shown = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(shown.standalones.map((s) => s.scenario)).toEqual(['curse_of_the_rougarou']);
		expect(shown.rewards.some((r) => r.catalogue === 'side')).toBe(true);

		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, showStandalones: false });
		const hidden = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(hidden.standalones).toEqual([]);
		expect(hidden.standaloneUsage).toEqual([]);
		expect(hidden.rewards.some((r) => r.catalogue === 'side')).toBe(true);
		expect(hidden.cardsInPlay['01039']).toBe(1);
	});

	it('count Standalone Mode plays apart from the side stories only when asked', () => {
		const { doc, c1 } = build();
		const sa = createStandalone(doc, {
			source: 'pack',
			campaignCode: 'side',
			scenario: 'curse_of_the_rougarou',
			title: 'Rougarou'
		});
		addParticipant(doc, sa.id, doc.players[0]);
		c1.logs.push(
			...standalonesToEntries([{ standalone: 'curse_of_the_rougarou', resolution: 'R2' }])
		);
		const together = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		const both = together.standalones.find((s) => s.scenario === 'curse_of_the_rougarou');
		expect([both?.archivePlays, both?.insertedPlays]).toEqual([1, 1]);
		expect(together.standaloneModeOnly).toEqual([]);

		doc.profileSettings = JSON.stringify({
			...DEFAULT_PROFILE_SETTINGS,
			separateStandaloneMode: true
		});
		const apart = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		const alone = apart.standaloneModeOnly.find((s) => s.scenario === 'curse_of_the_rougarou');
		expect([alone?.archivePlays, alone?.insertedPlays, alone?.plays.total]).toEqual([1, 0, 1]);
		expect(apart.standalones.find((s) => s.scenario === 'curse_of_the_rougarou')?.plays.total).toBe(
			2
		);
	});
	it("leave out a side story whose scenario can't be one", () => {
		const { doc, c1 } = build();
		c1.logs.push(
			...standalonesToEntries([{ standalone: 'the_labyrinths_of_lunacy', resolution: 'R2' }])
		);
		const payload = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(payload.standalones.some((s) => s.scenario === 'the_labyrinths_of_lunacy')).toBe(false);
	});
	it("count the Standalone Archives' decks alone, only while Standalone Mode is counted apart", () => {
		const { doc, aCode } = build();
		const sa = createStandalone(doc, {
			source: 'pack',
			campaignCode: 'side',
			scenario: 'curse_of_the_rougarou',
			title: 'Rougarou'
		});
		addParticipant(doc, sa.id, doc.players[0]);
		addDeck(doc, sa.id, {
			ownerCode: aCode,
			investigator: '01003',
			versions: version({ '01039': 1 })
		});
		const together = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(together.standaloneModeCardStats).toEqual({});
		expect(together.standaloneModeInvestigatorCareers).toEqual([]);

		doc.profileSettings = JSON.stringify({
			...DEFAULT_PROFILE_SETTINGS,
			separateStandaloneMode: true
		});
		const apart = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		// The campaigns' decks (01021, 01088 run by 01001, 01002) are left out; 01039 counts as its
		// Revised Core printing.
		expect(Object.keys(apart.standaloneModeCardStats)).toEqual(['01539']);
		expect(apart.standaloneModeInvestigatorCareers.map((i) => [i.code, i.decks])).toEqual([
			['01003', 1]
		]);
		expect(apart.cardStats['01521']).toBeDefined();
	});
});

describe("a campaign's scenarios played in Standalone Mode", () => {
	it('are archived but only their decks count', () => {
		const { doc, aCode } = build();
		const sa = createStandalone(doc, {
			source: 'campaign',
			campaignCode: 'notz',
			scenario: 'the_gathering',
			title: 'Gathering'
		});
		addParticipant(doc, sa.id, doc.players[0]);
		addDeck(doc, sa.id, {
			ownerCode: aCode,
			investigator: '01003',
			versions: version({ '01039': 1 })
		});
		const p = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(p.standalones).toEqual([]);
		expect(p.cardsInPlay['01039']).toBe(1);
	});
});

describe('trauma, death and insanity', () => {
	it('join each tracked campaign deck, and leave when Compile Settings hides them', () => {
		const { doc, c1, aCode } = build();
		const deckId = doc.campaigns.find((c) => c.id === c1.id)!.decks[0].id;
		setDeckTrauma(doc, c1.id, deckId, { physical: 1, mental: 3, end: 'insane' });
		const deckOf = () => buildSubjectPayload(doc, aCode).deckHistory.find((d) => d.id === deckId);
		expect(deckOf()?.trauma).toEqual({ physical: 1, mental: 3, end: 'insane' });

		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, showTrauma: false });
		expect(deckOf()).not.toHaveProperty('trauma');

		// A play on a difficulty the profile doesn't track counts nothing from its campaign.
		doc.profileSettings = JSON.stringify(DEFAULT_PROFILE_SETTINGS);
		updateRecordGeneral(doc, c1.id, { difficulty: 'expert' });
		expect(deckOf()).not.toHaveProperty('trauma');
	});
});

describe('trauma reaching their health or sanity', () => {
	it('shows them killed until it is lowered, without recording it', () => {
		const { doc, c1, aCode } = build();
		const deck = doc.campaigns.find((c) => c.id === c1.id)!.decks[0]; // Roland Banks: health 9
		const traumaOf = () =>
			buildSubjectPayload(doc, aCode).deckHistory.find((d) => d.id === deck.id)?.trauma;
		setDeckTrauma(doc, c1.id, deck.id, { physical: 9 });
		expect(deck.trauma).toEqual({ physical: 9 });
		expect(traumaOf()).toEqual({ physical: 9, end: 'killed', limitReached: true });
		setDeckTrauma(doc, c1.id, deck.id, { physical: 8 });
		expect(traumaOf()).toEqual({ physical: 8 });
	});
});

describe('teammates', () => {
	it("are the investigators of a play's other decks, whoever played them", () => {
		const { doc, aCode, bCode, c1, c2 } = build();
		addDeck(doc, c2.id, { ownerCode: aCode, investigator: '01004', versions: version({}) });
		const deckIn = (subject: string, campaignId: string) =>
			buildSubjectPayload(doc, subject).deckHistory.find((d) => d.campaignId === campaignId);

		expect(deckIn(aCode, c2.id)?.teammates).toEqual(['01002']);
		expect(deckIn(bCode, c2.id)?.teammates).toEqual(['01004']);
		// Played alone.
		expect(deckIn(aCode, c1.id)).not.toHaveProperty('teammates');
	});

	it("rebuild a player's decks when another player's deck changes", () => {
		const { doc, aCode, c2 } = build();
		addDeck(doc, c2.id, { ownerCode: aCode, investigator: '01004', versions: version({}) });
		const before = segmentSignatures(doc, aCode).cards;
		addDeck(doc, c2.id, { ownerCode: null, investigator: '01005', versions: version({}) });
		expect(segmentSignatures(doc, aCode).cards).not.toBe(before);
	});
});

describe('resolutions read from the campaign log', () => {
	const note = (id: string) => ({
		key: `campaign_notes.${id}`,
		section: 'campaign_notes',
		args: []
	});
	function tskPlays() {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const anna = doc.players[0];
		const won = createCampaign(doc, { campaignCode: 'tskc', title: 'Won' });
		const lost = createCampaign(doc, { campaignCode: 'tskc', title: 'Lost' });
		for (const c of [won, lost]) addParticipant(doc, c.id, anna);
		setRecordLogs(doc, won.id, [
			note('cell_made_a_deal_with_desi'),
			note('desi_is_in_your_debt'),
			note('know_the_passphrase')
		]);
		const lostNotes = [
			note('cell_has_been_ambushed'),
			note('cell_did_not_discover_the_truth_in_havana'),
			note('have_not_seen_the_last_of_desi')
		];
		setRecordLogs(doc, lost.id, lostNotes);
		return { doc, lost, lostNotes };
	}
	const dancingMad = (p: ProfilePayload, fromLog: boolean) =>
		(fromLog ? p.scenariosFromLog : p.scenarios)
			.find((f) => f.family === 'tskc')
			?.scenarios.find((s) => s.scenario === 'dancing_mad');

	it('count plays and results, and light only the resolution the log names', () => {
		const { doc } = tskPlays();
		for (const fromLog of [false, true]) {
			const s = dancingMad(buildSubjectPayload(doc, ACCOUNT_SUBJECT), fromLog);
			expect(s?.plays.total).toBe(2);
			expect(s?.succeed?.total).toBe(1);
			expect(s?.failed?.total).toBe(1);
			expect(s?.visited).toEqual(['R1']);
			// Version I is the deal with Desi, Version II the ambush.
			expect(
				s?.versions?.map((v) => [v.plays.total, v.succeed?.total ?? 0, v.failed?.total ?? 0])
			).toEqual([
				[1, 1, 0],
				[1, 0, 1]
			]);
		}
	});

	it("give way to the Extra tab's resolution, which Log-only mode leaves out", () => {
		const { doc, lost, lostNotes } = tskPlays();
		setRecordLogs(doc, lost.id, [
			...lostNotes,
			{ key: 'dancing_mad', section: '__resolution', args: [{ type: 'string', value: 'R2' }] }
		]);
		const p = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(dancingMad(p, false)?.visited).toEqual(['R1', 'R2']);
		expect(dancingMad(p, true)?.visited).toEqual(['R1']);
		expect(dancingMad(p, true)?.failed?.total).toBe(1);
	});
});

describe('campaign log sheets', () => {
	it('are compiled for the Calendar campaigns only while the profile shows them', () => {
		const { doc, c1, c2 } = build();
		c2.displayInProfile = 'hidden';
		const shown = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(Object.keys(shown.logSheets)).toEqual([c1.id]);
		expect(shown.logSheets[c1.id]['inv.0.investigator']).toBeDefined();

		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, showLogSheets: false });
		expect(buildSubjectPayload(doc, ACCOUNT_SUBJECT).logSheets).toEqual({});
	});

	it('are the only place in a profile a custom line shows', () => {
		const { doc, c1 } = build();
		const { logSheets: before, ...without } = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		setRecordLogs(doc, c1.id, [
			...c1.logs,
			{
				key: 'campaign_notes.__custom',
				section: 'campaign_notes',
				args: [{ type: 'string', value: 'you have identified the solution.' }]
			}
		]);
		const { logSheets: after, ...withLine } = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(JSON.stringify(before)).not.toContain('identified the solution');
		expect(JSON.stringify(after)).toContain('identified the solution');
		expect(withLine).toEqual(without);
	});
});

describe('cards a standalone can win', () => {
	it('are earned by a Standalone Mode win as well as by a side-story', () => {
		const { doc, c1 } = build();
		const sa = createStandalone(doc, {
			source: 'pack',
			campaignCode: 'side',
			scenario: 'the_eternal_slumber',
			title: 'Slumber'
		});
		addParticipant(doc, sa.id, doc.players[0]);
		sa.logs.push({
			key: 'the_eternal_slumber',
			section: '__resolution',
			args: [{ type: 'string', value: 'R1' }]
		});
		const archiveOnly = buildSubjectPayload(doc, ACCOUNT_SUBJECT).standaloneBespoke[
			'side.the_eternal_slumber'
		];
		expect(archiveOnly?.cards['83055'].total).toBe(1);

		c1.logs.push(
			...standalonesToEntries([{ standalone: 'the_eternal_slumber', resolution: 'R1' }])
		);
		const both = buildSubjectPayload(doc, ACCOUNT_SUBJECT).standaloneBespoke[
			'side.the_eternal_slumber'
		];
		expect(both?.cards['83055'].total).toBe(2);
	});
});

describe('an achievement for winning as one investigator', () => {
	it('is earned with them left in the play, and by hand once they were killed', () => {
		const { doc, aCode } = build();
		const fhv = createCampaign(doc, { campaignCode: 'fhv', title: 'Vale' });
		addParticipant(doc, fhv.id, doc.players[0]);
		addDeck(doc, fhv.id, { ownerCode: aCode, investigator: '06005', versions: [] });
		fhv.logs.push({
			key: 'campaign_notes.the_vale_burned',
			section: 'campaign_notes',
			args: []
		});
		const scream = () =>
			buildSubjectPayload(doc, aCode)
				.achievements.families.find((f) => f.family === 'fhv')!
				.achievements.find((a) => a.id === 'captivating_scream')!;
		expect(scream()).toMatchObject({ earned: true, scope: 'extra' });

		setDeckTrauma(doc, fhv.id, fhv.decks[0].id, { end: 'killed' });
		expect(scream().earned).toBe(false);

		setManualAchievement(
			doc,
			fhv.id,
			{ family: 'fhv', achievementId: 'captivating_scream', itemId: null },
			true
		);
		expect(scream().earned).toBe(true);
	});
});

describe('an achievement tallied across scenarios', () => {
	it('is earned at its goal, and shows the highest count a campaign kept', () => {
		const { doc, aCode } = build();
		const play = (tally: number) => {
			const c = createCampaign(doc, { campaignCode: 'tic', title: `Tally ${tally}` });
			addParticipant(doc, c.id, doc.players[0]);
			setAchievementTracker(doc, c.id, 'gone_fishing', tally);
			setAchievementTracker(doc, c.id, 'bigger_fish', 'attempting');
			return c;
		};
		const find = (id: string) =>
			buildSubjectPayload(doc, aCode)
				.achievements.families.find((f) => f.family === 'tic')!
				.achievements.find((a) => a.id === id)!;
		play(14);
		expect(find('gone_fishing')).toMatchObject({ earned: false, tally: { highest: 14, goal: 20 } });

		const best = play(23);
		play(9);
		expect(find('gone_fishing')).toMatchObject({
			earned: true,
			earnCount: 1,
			tally: { highest: 23, goal: 20 }
		});
		// Lowered below the goal it isn't, unless ticked by hand.
		setAchievementTracker(doc, best.id, 'gone_fishing', 19);
		expect(find('gone_fishing')).toMatchObject({ earned: false, tally: { highest: 19 } });
		setManualAchievement(
			doc,
			best.id,
			{ family: 'tic', achievementId: 'gone_fishing', itemId: null },
			true
		);
		expect(find('gone_fishing')).toMatchObject({ earned: true, tally: { highest: 19 } });
		// A rule's note is no count, and a draft counts for nothing.
		expect(find('bigger_fish')).not.toHaveProperty('tally');
		updateRecordGeneral(doc, best.id, { draft: true });
		expect(find('gone_fishing')).toMatchObject({ earned: false, tally: { highest: 14 } });
	});

	it('is never earned by a count without a fixed goal', () => {
		const { doc, aCode } = build();
		const c = createCampaign(doc, { campaignCode: 'tskc', title: 'Keys' });
		addParticipant(doc, c.id, doc.players[0]);
		setAchievementTracker(doc, c.id, 'cuisine', 5);
		const cuisine = buildSubjectPayload(doc, aCode)
			.achievements.families.flatMap((f) => f.achievements)
			.find((a) => a.id === 'cuisine')!;
		expect(cuisine).toMatchObject({ earned: false, tally: { highest: 5 } });
		expect(cuisine.tally).not.toHaveProperty('goal');
	});

	it('changes the logs signature, so an open profile follows it', () => {
		const { doc, c1 } = build();
		const before = segmentSignatures(doc, ACCOUNT_SUBJECT);
		setAchievementTracker(doc, c1.id, 'gone_fishing', 3);
		const after = segmentSignatures(doc, ACCOUNT_SUBJECT);
		expect(after.logs).not.toBe(before.logs);
		expect(after.cards).toBe(before.cards);
		// A rule's note is read by nothing.
		setAchievementTracker(doc, c1.id, 'bigger_fish', 'failed');
		expect(segmentSignatures(doc, ACCOUNT_SUBJECT).logs).toBe(after.logs);
	});
});

describe('how each achievement is tracked, and where', () => {
	it('carries across campaigns, a tally or a rule, and nothing for one scenario', () => {
		const { doc, aCode } = build();
		const families = buildSubjectPayload(doc, aCode).achievements.families;
		const find = (family: string, id: string) =>
			families.find((f) => f.family === family)?.achievements.find((a) => a.id === id);
		expect(find('cob', 'its_part_of_my_backstory')).toMatchObject({ acrossCampaigns: true });
		expect(find('tic', 'gone_fishing')).toMatchObject({ acrossScenarios: 'tally' });
		expect(find('tic', 'gone_fishing')).not.toHaveProperty('scenario');
		expect(find('tic', 'bigger_fish')).toMatchObject({ acrossScenarios: 'rule' });
		// A Return To one, shared into its base campaign.
		expect(find('tfa', 'built_up_an_immunity')).toMatchObject({ acrossScenarios: 'rule' });
		expect(
			find('rtdwl', 'remind_me_not_to_piss_her_off') ?? find('dwl', 'remind_me_not_to_piss_her_off')
		).toMatchObject({ returnToOnly: true });
		expect(find('tfa', 'built_up_an_immunity')).not.toHaveProperty('returnToOnly');
		expect(find('notz', 'pinch_hitter')).toMatchObject({ needsCards: ['01074'] });
		const oneScenario = find('tic', 'die_already');
		expect(oneScenario).toMatchObject({ scenario: 'the_pit_of_despair' });
		expect(oneScenario).not.toHaveProperty('acrossCampaigns');
		expect(oneScenario).not.toHaveProperty('acrossScenarios');
	});
});
