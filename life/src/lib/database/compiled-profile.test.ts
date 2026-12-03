import { DatabaseError } from './errors';
import { describe, expect, it } from 'vitest';
import {
	COMPILED_PROFILE_VERSION,
	makeCompiledProfileFile,
	parseCompiledProfileFile,
	stripCompiledProfile
} from './compiled-profile';
import type { Tally } from '$lib/campaign/utils/tally';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';

/** A payload with one of every English-bearing structure populated. */
/** A tally of `n` Standard plays. */
const t = (n: number): Tally => ({ total: n, byTier: n ? { standard: n } : {} });

function payload(): ProfilePayload {
	return {
		subject: {
			kind: 'account',
			uid: '__account__',
			name: '5argon',
			iconCardCode: '07005',
			members: []
		},
		summary: {
			totalPlays: 2,
			totalWins: 0,
			campaignsPlayed: 1,
			ownedCampaigns: 1,
			campaignsClearedAny: 0,
			campaignsClearedByTier: {},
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
				draft: false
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
				state: 'attempted'
			}
		],
		achievements: {
			families: [
				{
					family: 'eoe',
					name: 'Edge of the Earth',
					earned: 0,
					total: 1,
					achievements: [
						{
							id: 'mad_with_power',
							title: 'Mad With Power',
							text: 'Exhaust fifteen…',
							earned: false,
							inferred: false,
							earnCount: 0,
							earnedTiers: []
						}
					]
				}
			]
		},
		clearGrid: [
			{
				family: 'eoe',
				name: 'Edge of the Earth',
				byTier: { hard: 'attempted' },
				plays: 2,
				product: 'eoec',
				owned: true
			} as never
		],
		soloClearGrid: [],
		trueSoloClearGrid: [],
		winLossRecord: [
			{
				family: 'eoe',
				name: 'Edge of the Earth',
				plays: 2,
				wins: 0,
				losses: 1,
				special: 0,
				inProgress: 1,
				byTier: {}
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
						tally: { total: 1, byTier: { hard: 1 } }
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
						bestByTier: {},
						plays: { total: 3, byTier: { standard: 2, hard: 1 } },
						resolutions: ['no_resolution', 'R1'],
						visited: ['R1'],
						tallies: { R1: { total: 3, byTier: { standard: 2, hard: 1 } } },
						verdicts: {},
						succeed: null,
						failed: null
					}
				],
				resolutionsVisited: 1,
				resolutionsTotal: 2
			}
		],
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
		rewards: [],
		traumaTally: {
			killed: 0,
			insane: 1,
			pyrrhic: 0,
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
					pyrrhic: false,
					tier: 'hard'
				}
			]
		},
		bespoke: {
			eoe: {
				family: 'eoe',
				plays: 3,
				killed: { dyer: t(2) },
				demons: { kensler: t(1) },
				survived: { kensler: t(3) },
				rescued: { dyer: t(1) },
				supplies: { green_soapstone: t(2) },
				camped: { camp_icy_wastes: t(1) },
				memoriesBanishedLocations: { airfield: t(2) },
				memoriesBanishedEnemies: { hunt_gone_awry: t(1) },
				memoriesBanishedLocationsCount: 1,
				memoriesBanishedEnemiesCount: 1,
				banishedPerRun: { max: 5, min: 2 },
				fatalMiragePlayCounts: { once: t(1), twice: t(0), thrice: t(1) },
				frost: { max: 6, min: 2 },
				shelter: { max: 4, min: 1 },
				miasma: { plan: t(2), eludes: t(1) },
				iceAndDeath: {
					skippedPart2: t(1),
					skippedPart3: t(0),
					fled: t(1),
					escaped: t(2),
					defeated: t(1)
				}
			}
		},
		specialInteractions: [],
		cardUsage: { '01087': 1 },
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
		cardStats: {},
		weaknessDraws: [],
		deckCareer: {
			decks: 0,
			xp: 0,
			upgrades: 0,
			classes: [],
			record: {
				plays: { total: 0, byTier: {} },
				wins: { total: 0, byTier: {} },
				special: 0,
				losses: 0
			},
			totals: {
				lists: 0,
				size: 0,
				icons: [0, 0, 0, 0, 0]
			}
		},
		settings: {
			v: 5,
			ownedProducts: null,
			trackedTiers: [],
			trackedCampaignGroups: [],
			hideUntrackedDifficultyAchievements: true,
			coverageAwards: [],
			defaultArchiveDisplayInProfile: 'visible',
			panes: {} as never,
			campaigns: {},
			standalones: {}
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
		expect(out.summary.totalPlays).toBe(2);
		expect(out.summary.achievementsTotal).toBe(1);
		expect(out.bespoke.eoe!.memoriesBanishedLocationsCount).toBe(1);
		expect(out.bespoke.eoe!.fatalMiragePlayCounts).toEqual({
			once: t(1),
			twice: t(0),
			thrice: t(1)
		});
		expect(out.scenarios[0].scenarios[0].tallies.R1).toEqual({
			total: 3,
			byTier: { standard: 2, hard: 1 }
		});
		// EotE bespoke tallies are included verbatim (member/item ids + counts, no English).
		expect(out.bespoke.eoe!.killed.dyer).toEqual(t(2));
		expect(out.bespoke.eoe!.survived.kensler).toEqual(t(3));
		expect(out.bespoke.eoe!.camped.camp_icy_wastes).toEqual(t(1));
	});
});

describe('compiled profile file (envelope)', () => {
	const subject: ProfileSubject = {
		kind: 'group',
		uid: 'g1',
		name: 'Table A',
		iconCardCode: null,
		members: [
			{ name: 'Anna', iconCardCode: '01001' },
			{ name: 'Bob', iconCardCode: '02001' }
		]
	};
	const exportedAt = '2026-06-24T00:00:00.000Z';

	it('wraps the stripped profile in a versioned, sniffable envelope', () => {
		// In real use the envelope subject IS the payload's subject (downloadCompiledProfile
		// passes payload.subject), so model that here.
		const groupPayload: ProfilePayload = { ...payload(), subject };
		const file = makeCompiledProfileFile(subject, groupPayload, exportedAt);
		expect(file.kind).toBe('arkham-life-compiled-profile');
		expect(file.v).toBe(COMPILED_PROFILE_VERSION);
		expect(file.exportedAt).toBe(exportedAt);
		expect(file.subject).toEqual(subject);
		expect(file.profile).toEqual(stripCompiledProfile(groupPayload));
		// Group member names + avatars survive (no anonymization).
		expect(file.subject.members).toEqual(subject.members);
		expect(file.profile.subject.members).toEqual(subject.members);
	});

	it('round-trips through JSON and validates', () => {
		const file = makeCompiledProfileFile(subject, payload(), exportedAt);
		const parsed = parseCompiledProfileFile(JSON.parse(JSON.stringify(file)));
		expect(parsed).toEqual(file);
	});

	it('carries sub-profiles as whole files, one level deep and one per subject', () => {
		const sub = (uid: string): ProfilePayload => ({
			...payload(),
			subject: { kind: 'player', uid, name: uid, iconCardCode: null, members: [] }
		});
		const file = makeCompiledProfileFile(subject, payload(), exportedAt, [sub('a'), sub('b')]);
		expect(file.subProfiles?.map((f) => f.subject.uid)).toEqual(['a', 'b']);
		expect(parseCompiledProfileFile(JSON.parse(JSON.stringify(file)))).toEqual(file);
		expect(makeCompiledProfileFile(subject, payload(), exportedAt)).not.toHaveProperty(
			'subProfiles'
		);

		const [a, b] = file.subProfiles!;
		const crafted = { ...file, subProfiles: [{ ...a, subProfiles: [b] }, a, { ...b, subject }] };
		expect(parseCompiledProfileFile(crafted).subProfiles).toEqual([a]);
		expect(() =>
			parseCompiledProfileFile({
				...file,
				subProfiles: [{ ...a, v: COMPILED_PROFILE_VERSION + 1 }]
			})
		).toThrow(DatabaseError);
		expect(() =>
			parseCompiledProfileFile({ ...file, subProfiles: [{ ...a, subject: undefined }] })
		).toThrow(DatabaseError);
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
		expect(codeOf({ kind: 'something-else', v: 1, profile: {} })).toBe('profile-unrecognized');
		const kind = 'arkham-life-compiled-profile';
		expect(codeOf({ kind, v: COMPILED_PROFILE_VERSION + 1, profile: {} })).toBe('profile-newer');
		expect(codeOf({ kind, v: 1, profile: {} })).toBe('profile-too-old');
	});
});
