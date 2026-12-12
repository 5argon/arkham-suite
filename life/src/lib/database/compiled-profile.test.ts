import { DatabaseError } from './errors';
import { describe, expect, it } from 'vitest';
import {
	COMPILED_PROFILE_VERSION,
	makeCompiledProfileFile,
	parseCompiledProfileFile,
	stripCompiledProfile
} from './compiled-profile';
import { DEFAULT_PROFILE_SETTINGS } from '$lib/campaign/profile/profile-settings';
import { hydrateCompiledProfile } from './hydrate-compiled-profile';
import type { Tally } from '$lib/campaign/utils/tally';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';

/** A payload with one of every English-bearing structure populated. */
/** A tally of `n` Standard plays. */
const t = (n: number): Tally => ({ total: n, byDifficulty: n ? { standard: n } : {} });

function payload(): ProfilePayload {
	return {
		subject: {
			kind: 'account',
			playerCode: '__account__',
			name: '5argon',
			iconCardCode: '07005',
			members: []
		},
		summary: {
			campaignPlays: 2,
			campaignWins: 0,
			campaignsPlayed: 1,
			campaignsTracked: 1,
			campaignsCleared: 0,
			campaignsClearedByDifficulty: {},
			achievementsEarned: 0,
			achievementsTotal: 1,
			investigatorsPlayed: 1,
			cardsPlayed: 1,
			standalonePlays: 1
		},
		campaigns: [
			{
				id: 'c1',
				title: 'My Edge Run',
				campaignCode: 'eote',
				difficulty: 'hard',
				playerCount: 2,
				finishDate: 1,
				startDate: null,
				draft: false,
				players: []
			}
		],
		calendar: [
			{
				campaignId: 'c1',
				title: 'My Edge Run',
				campaignCode: 'eote',
				family: 'eoe',
				difficulty: 'hard',
				date: 1,
				dateKind: 'finish',
				outcome: 'attempted',
				ending: { key: 'the_investigators_were_defeated', kind: 'loss' },
				investigators: ['01001', '01002']
			}
		],
		achievements: {
			families: [
				{
					family: 'eoe',
					name: 'Edge of the Earth',
					group: 'chapterOne',
					earned: 0,
					total: 1,
					achievements: [
						{
							id: 'mad_with_power',
							title: 'Mad With Power',
							text: 'Exhaust fifteen…',
							earned: false,
							scope: 'manual',
							earnCount: 0,
							earnedDifficulties: []
						}
					]
				}
			]
		},
		clearGrid: [
			{
				family: 'eoe',
				name: 'Edge of the Earth',
				byDifficulty: { hard: 'attempted' },
				plays: 2,
				product: 'eoec',
				owned: true
			} as never
		],
		soloView: false,
		playIds: [],
		playDifficulties: [],
		winLossRecord: [
			{
				family: 'eoe',
				name: 'Edge of the Earth',
				plays: 2,
				wins: 0,
				losses: 1,
				special: 0,
				inProgress: 1,
				byDifficulty: {}
			} as never
		],
		endings: [
			{
				family: 'eoe',
				name: 'Edge of the Earth',
				endings: [
					{
						key: 'campaign_notes.nameless_madness_escaped',
						text: 'the nameless madness escaped.',
						kind: 'loss',
						tally: { total: 1, byDifficulty: { hard: 1 } }
					}
				]
			}
		],
		scenarios: [
			{
				family: 'eoe',
				name: 'Edge of the Earth',
				scenarios: [
					{
						scenario: 'ice_and_death_part_1',
						name: 'Ice and Death, Part I',
						best: 0,
						total: 0,
						bestByDifficulty: {},
						bestCampaignId: null,
						plays: { total: 3, byDifficulty: { standard: 2, hard: 1 } },
						resolutions: ['no_resolution', 'R1'],
						visited: ['R1'],
						tallies: { R1: { total: 3, byDifficulty: { standard: 2, hard: 1 } } },
						verdicts: {},
						succeed: null,
						failed: null
					}
				],
				resolutionsVisited: 1,
				resolutionsTotal: 2
			}
		],
		scenariosFromLog: [],
		standaloneUsage: [
			{
				family: 'eoe',
				name: 'Edge of the Earth',
				standalones: [
					{
						scenario: 'carnevale_of_horrors',
						name: 'Carnevale of Horrors',
						count: 1,
						resolutions: ['R1']
					}
				],
				totalPlays: 1
			}
		],
		standalones: [],
		standaloneBespoke: {},
		standaloneModeOnly: [],
		standaloneModeOnlyBespoke: {},
		logSheets: {},
		rewards: [],
		traumaTally: {
			killed: 0,
			insane: 1,
			won: 0,
			possible: 0,
			perInvestigator: [{ code: '09004', killed: 0, insane: 1 }],
			events: [
				{
					family: 'eoe',
					families: ['eoe'],
					campaignId: 'c1',
					scenario: 'the_heart_of_madness_part_2',
					resolution: 'no_resolution',
					killed: null,
					insane: 'yes',
					targets: ['all'],
					allKilled: false,
					allInsane: true,
					result: 'lose',
					won: false,
					difficulty: 'hard'
				}
			]
		},
		campaignBespoke: {
			eoe: {
				family: 'eoe',
				plays: 3,
				killed: { dyer: t(2) },
				demons: { kensler: t(1) },
				survived: { kensler: t(3) },
				rescued: { dyer: t(1) },
				suppliesRecovered: { green_soapstone: t(2), dynamite: t(1) },
				suppliesKept: { green_soapstone: t(2) },
				suppliesLost: { dynamite: t(1) },
				camped: { camp_icy_wastes: t(1) },
				memoriesBanishedLocations: { airfield: t(2) },
				memoriesBanishedEnemies: { hunt_gone_awry: t(1) },
				memoriesBanishedLocationsCount: 1,
				memoriesBanishedEnemiesCount: 1,
				mostBanished: [],
				fatalMiragePlayCounts: { once: t(1), twice: t(0), thrice: t(1) },
				fewestFrost: [],
				mostFrost: [],
				highestShelter: [],
				miasma: { plan: t(2), eludes: t(1) },
				iceAndDeath: {
					skippedPart2: t(1),
					skippedPart3: t(0),
					fled: t(1),
					escaped: t(2),
					defeated: t(1)
				},
				heartOfMadness: { mostSeals: [], improper: t(0) }
			}
		},
		specialInteractions: [],
		cardsInPlay: { '01087': 1 },
		usedOnce: {},
		specialistUsage: {},
		multiClassAccess: {},
		insightDecks: [],
		eligibilityInsights: {},
		charismaTopDecks: [],
		relicTopDecks: [],
		customizableUsage: {},
		deckHistory: [],
		investigatorCareers: [],
		standaloneModeInvestigatorCareers: [],
		cardStats: {},
		standaloneModeCardStats: {},
		weaknessDraws: [],
		deckCareer: {
			decks: 0,
			xp: 0,
			upgrades: 0,
			classes: [],
			stats: [],
			totals: {
				withList: 0,
				size: 0,
				commitIcons: [0, 0, 0, 0, 0]
			}
		},
		settings: {
			...DEFAULT_PROFILE_SETTINGS,
			trackedDifficulties: [],
			coverageAwards: [],
			pageLayouts: {} as never
		}
	};
}

describe('stripCompiledProfile', () => {
	const out = stripCompiledProfile(payload());
	const json = JSON.stringify(out);

	it('drops every re-derivable English string', () => {
		// A representative sample of each English-bearing field is gone from the artifact.
		for (const s of [
			'Edge of the Earth', // family/campaign names (clearGrid/winLossRecord/endings/families)
			'Mad With Power',
			'Exhaust fifteen', // achievement title/text
			'the nameless madness escaped', // ending text
			'Carnevale of Horrors' // standalone scenario name (re-derivable from its id)
		]) {
			expect(json).not.toContain(s);
		}
	});

	it('keeps keys, user data, stats, and non-re-derivable derived data', () => {
		expect(json).toContain('5argon'); // user name
		expect(json).toContain('My Edge Run'); // user campaign title
		expect(json).toContain('eoe'); // family key
		expect(json).toContain('mad_with_power'); // achievement id
		expect(json).toContain('campaign_notes.nameless_madness_escaped'); // ending key
		expect(json).toContain('01087'); // card code
		// structure + numbers preserved
		expect(out.achievements).toBeTruthy();
		expect(out.clearGrid[0].plays).toBe(2);
		// the unified scenarios record is included, with the per-difficulty tally counts kept
		// (numbers, not re-derivable) but the family + scenario names stripped (re-derivable).
		expect(out.scenarios[0].family).toBe('eoe');
		expect(out.scenarios[0]).not.toHaveProperty('name');
		expect(out.scenarios[0].scenarios[0]).not.toHaveProperty('name');
		// Standalone usage is included: ids + counts kept, family + scenario names stripped.
		expect(out.standaloneUsage[0].family).toBe('eoe');
		expect(out.standaloneUsage[0]).not.toHaveProperty('name');
		expect(out.standaloneUsage[0].standalones[0]).toEqual({
			scenario: 'carnevale_of_horrors',
			count: 1,
			resolutions: ['R1']
		});
		// The cross-family summary block + precomputed blob aggregates are carried whole
		// (the public-contract headline fields).
		expect(out.summary.campaignPlays).toBe(2);
		expect(out.summary.achievementsTotal).toBe(1);
		expect(out.campaignBespoke.eoe!.memoriesBanishedLocationsCount).toBe(1);
		expect(out.campaignBespoke.eoe!.fatalMiragePlayCounts).toEqual({
			once: t(1),
			twice: t(0),
			thrice: t(1)
		});
		expect(out.scenarios[0].scenarios[0].tallies.R1).toEqual({
			total: 3,
			byDifficulty: { standard: 2, hard: 1 }
		});
		// EotE bespoke tallies are included verbatim (member/item ids + counts, no English).
		expect(out.campaignBespoke.eoe!.killed.dyer).toEqual(t(2));
		expect(out.campaignBespoke.eoe!.survived.kensler).toEqual(t(3));
		expect(out.campaignBespoke.eoe!.camped.camp_icy_wastes).toEqual(t(1));
	});
});

describe('compiled profile file (envelope)', () => {
	const subject: ProfileSubject = {
		kind: 'group',
		playerCode: 'g1',
		name: 'Table A',
		iconCardCode: null,
		members: [
			{ name: 'Anna', iconCardCode: '01001' },
			{ name: 'Bob', iconCardCode: '02001' }
		]
	};
	const compiledAt = '2026-06-24T00:00:00.000Z';

	it('wraps the stripped profile in a versioned, sniffable envelope', () => {
		// In real use the envelope subject IS the payload's subject (downloadCompiledProfile
		// passes payload.subject), so model that here.
		const groupPayload: ProfilePayload = { ...payload(), subject };
		const file = makeCompiledProfileFile({ payload: groupPayload }, compiledAt);
		expect(file.kind).toBe('arkham-life-compiled-profile');
		expect(file.version).toBe(COMPILED_PROFILE_VERSION);
		expect(file.compiledAt).toBe(compiledAt);
		expect(file.subject).toEqual(subject);
		expect(file.profile).toEqual(stripCompiledProfile(groupPayload));
		// Group member names + avatars survive (no anonymization).
		expect(file.subject.members).toEqual(subject.members);
		expect(file.profile.subject.members).toEqual(subject.members);
	});

	const main = (): ProfilePayload => ({ ...payload(), subject });

	it('round-trips through JSON and validates', () => {
		const file = makeCompiledProfileFile({ payload: main() }, compiledAt);
		const parsed = parseCompiledProfileFile(JSON.parse(JSON.stringify(file)));
		expect(parsed).toEqual(file);
	});

	it('carries sub-profiles as whole files, one level deep and one per subject', () => {
		const sub = (playerCode: string): ProfilePayload => ({
			...payload(),
			subject: { kind: 'player', playerCode, name: playerCode, iconCardCode: null, members: [] }
		});
		const file = makeCompiledProfileFile({ payload: main() }, compiledAt, [
			{ payload: sub('a') },
			{ payload: sub('b') }
		]);
		expect(file.subProfiles?.map((f) => f.subject.playerCode)).toEqual(['a', 'b']);
		expect(parseCompiledProfileFile(JSON.parse(JSON.stringify(file)))).toEqual(file);
		expect(makeCompiledProfileFile({ payload: main() }, compiledAt)).not.toHaveProperty(
			'subProfiles'
		);

		const [a, b] = file.subProfiles!;
		const crafted = { ...file, subProfiles: [{ ...a, subProfiles: [b] }, a, { ...b, subject }] };
		expect(parseCompiledProfileFile(crafted).subProfiles).toEqual([a]);
		expect(() =>
			parseCompiledProfileFile({
				...file,
				subProfiles: [{ ...a, version: COMPILED_PROFILE_VERSION + 1 }]
			})
		).toThrow(DatabaseError);
		expect(() =>
			parseCompiledProfileFile({ ...file, subProfiles: [{ ...a, subject: undefined }] })
		).toThrow(DatabaseError);
	});

	it("carries a player's solo play view beside their profile, and a sub-profile's beside its own", () => {
		const solo: ProfilePayload = { ...main(), soloView: true };
		const trueSolo: ProfilePayload = { ...solo, campaigns: [] };
		const file = makeCompiledProfileFile({ payload: main(), solo, trueSolo }, compiledAt, [
			{ payload: main(), solo }
		]);
		expect(file.solo).toEqual(stripCompiledProfile(solo));
		expect(file.trueSolo).toEqual(stripCompiledProfile(trueSolo));
		expect(file.subProfiles?.[0]).not.toHaveProperty('trueSolo');
		expect(file.subProfiles?.[0].solo).toEqual(stripCompiledProfile(solo));
		expect(makeCompiledProfileFile({ payload: main() }, compiledAt)).not.toHaveProperty('solo');
	});

	it('rejects unrecognizable, newer and too-old files with a code', () => {
		const codeOf = (value: unknown) => {
			try {
				parseCompiledProfileFile(value);
			} catch (e) {
				return e instanceof DatabaseError ? e.code : 'other';
			}
			return 'none';
		};
		expect(codeOf({})).toBe('profile-unrecognized');
		expect(codeOf({ kind: 'something-else', version: 1, profile: {} })).toBe(
			'profile-unrecognized'
		);
		const kind = 'arkham-life-compiled-profile';
		expect(codeOf({ kind, version: COMPILED_PROFILE_VERSION + 1, profile: {} })).toBe(
			'profile-newer'
		);
		expect(codeOf({ kind, version: 0, profile: {} })).toBe('profile-too-old');
	});
});

describe('log sheets', () => {
	it('are written once in the outer file, and each profile reads back only its own', () => {
		const sheetA = { a1: { kind: 'tick' as const } };
		const sheetB = { b1: { kind: 'tick' as const } };
		const own: ProfilePayload = { ...payload(), logSheets: { A: sheetA, B: sheetB } };
		const base = payload();
		const sub: ProfilePayload = {
			...base,
			subject: { ...base.subject, playerCode: 'SUB-SUB-SUB' },
			logSheets: { B: sheetB }
		};
		const file = makeCompiledProfileFile({ payload: own }, '2026-12-11T00:00:00.000Z', [
			{ payload: sub }
		]);
		expect(file.logSheets).toEqual({ A: sheetA, B: sheetB });
		expect(file.profile.logSheetIds).toEqual(['A', 'B']);
		expect(file.subProfiles?.[0].profile.logSheetIds).toEqual(['B']);
		expect(file.subProfiles?.[0]).not.toHaveProperty('logSheets');
		expect(JSON.stringify(file).split('"b1"')).toHaveLength(2);

		const read = parseCompiledProfileFile(JSON.parse(JSON.stringify(file)));
		expect(hydrateCompiledProfile(read).logSheets).toEqual({ A: sheetA, B: sheetB });
		const readSub = read.subProfiles![0];
		expect(hydrateCompiledProfile(readSub, read.logSheets).logSheets).toEqual({ B: sheetB });
	});
});
