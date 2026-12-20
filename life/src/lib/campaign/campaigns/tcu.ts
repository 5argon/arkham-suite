/** The Circle Undone per-campaign tallies, read from the campaign log. How far a play got and the
 *  Before the Black Throne version come from the Extra resolutions. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { readPlay, tallyNotes, tallyPlays, type Play } from '../records/play';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import type { SignatureRuns } from '../utils/signature-runs';
import type { Tally } from '../utils/tally';
import {
	defineCampaignBuilder,
	endingOf,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';
import {
	reachedIndex,
	signatureSideRuns,
	sideTotals,
	tallySources,
	type SideBead,
	type SideRun,
	type SourceTally
} from './two-sided';

/** The story scenarios in play order. */
const STORY_SCENARIOS = [
	'the_witching_hour',
	'at_deaths_doorstep',
	'the_secret_name',
	'the_wages_of_sin',
	'for_the_greater_good',
	'union_and_disillusion',
	'in_the_clutches_of_chaos',
	'before_the_black_throne'
];

/** The four who vanish at the estate (their cards, also their log sections) and their trail note. */
const MISSING_PERSONS: { code: string; trail: string }[] = [
	{ code: '05046', trail: 'on_gavriellas_trail' },
	{ code: '05047', trail: 'on_jeromes_trail' },
	{ code: '05048', trail: 'on_valentinos_trail' },
	{ code: '05049', trail: 'on_pennys_trail' }
];
/** How a missing person can be lost at the estate, in book order. */
const TCU_FATES = [
	'taken_by_the_watcher',
	'claimed_by_specters',
	'disappeared_into_the_mist',
	'pulled_into_the_spectral_realm'
];

/** Before the Black Throne's endings. Azathoth slumbering is the clean ending only without the
 *  Pipers or the Black Book recorded after it ({@link endingOf}). */
const FINALE_ENDINGS = [
	// Return to's R6 lulls Azathoth back to sleep too.
	{ id: 'clean', ending: 'azathoth_slumbers', resolutions: ['R3', 'R6'] },
	{ id: 'black_book', ending: 'signed_the_black_book', resolutions: ['R4'] },
	{ id: 'pipers', ending: 'lead_investigator_joins_pipers', resolutions: ['R2'] },
	{ id: 'devoured', ending: 'azathoth_devoured_the_universe', resolutions: ['R1'] }
];

// ── Lodge / Coven ──

export type AllegianceSide = 'lodge' | 'coven';
const ALLEGIANCE_SIDES = ['lodge', 'coven'] as const;

export interface AllegianceBead extends SideBead<AllegianceSide> {
	/** The Price of Progress: a Lodge member secretly deceiving it. */
	deceiving?: boolean;
}
export type AllegianceRun = SideRun<AllegianceSide, AllegianceBead>;

/** The allegiance decision points in book order. */
export const TCU_ALLEGIANCE_SOURCES = [
	'the_price_of_progress',
	'the_secret_name',
	'the_inner_circle',
	'union_and_disillusion',
	'in_the_clutches_of_chaos'
];
/** [source, Lodge note, Coven note, weight]; siding at Union and Disillusion weighs double. */
const PAIRED_SOURCES: [string, string, string, number][] = [
	['the_price_of_progress', 'members_of_the_lodge', 'enemies_of_the_lodge', 1],
	['the_secret_name', 'told_lodge_about_coven', 'hid_knowledge_of_coven', 1],
	['the_inner_circle', 'inducted_into_the_inner_circle', 'kept_mementos_hidden', 1],
	['union_and_disillusion', 'sided_with_the_lodge', 'sided_with_the_coven', 2]
];
/** In the Clutches of Chaos leans by the net of Anette's and Sanford's fates, and is neutral when
 *  they cancel out or the investigators continued alone. */
const CLUTCHES_LODGE = [
	'arrested_anette',
	'asked_sanford_for_assistance',
	'assumed_control_of_the_silver_twilight_lodge'
];
const CLUTCHES_COVEN = [
	'asked_anette_for_assistance',
	'anette_taught_you_the_spells_of_old',
	'arrested_sanford'
];

function allegianceBeads(p: Play): AllegianceBead[] {
	const beads: AllegianceBead[] = [];
	for (const [scenario, lodge, coven, amount] of PAIRED_SOURCES) {
		if (p.has(lodge)) {
			const deceiving =
				scenario === 'the_price_of_progress' ? { deceiving: p.has('deceiving_the_lodge') } : {};
			beads.push({ scenario, side: 'lodge', amount, ...deceiving });
		} else if (p.has(coven)) beads.push({ scenario, side: 'coven', amount });
	}
	const net = CLUTCHES_LODGE.filter(p.has).length - CLUTCHES_COVEN.filter(p.has).length;
	if (net)
		beads.push({
			scenario: 'in_the_clutches_of_chaos',
			side: net > 0 ? 'lodge' : 'coven',
			amount: 1
		});
	return beads;
}

function allegianceRun(p: Play): AllegianceRun {
	const beads = allegianceBeads(p);
	const ending = endingOf(p);
	return {
		beads,
		totals: sideTotals(ALLEGIANCE_SIDES, beads),
		outcomeKey: ending?.key ?? null,
		outcome: ending?.kind ?? null
	};
}

// ── Version axes (see VERSION_AXES) ──

/** Union and Disillusion's Act 3 (Beyond the Mist) version, chosen from the log: v. I sided with the
 *  Lodge; with the coven, v. II when deceiving the Lodge and inducted, v. III on two of {deceiving,
 *  hid the coven, kept mementos hidden}, else v. IV. */
export function unionCosmosVersionFromRecord(
	rec: CampaignRecord
): 'I' | 'II' | 'III' | 'IV' | null {
	const p = readPlay(rec);
	if (p.has('sided_with_the_lodge')) return 'I';
	if (!p.has('sided_with_the_coven')) return null;
	if (p.has('deceiving_the_lodge') && p.has('inducted_into_the_inner_circle')) return 'II';
	const deceptions = [
		'deceiving_the_lodge',
		'hid_knowledge_of_coven',
		'kept_mementos_hidden'
	].filter(p.has).length;
	return deceptions >= 2 ? 'III' : 'IV';
}

/** The Twist of Fate tally that sets Before the Black Throne's starting doom. */
export function pathWindsFromRecord(rec: CampaignRecord): string | null {
	const p = readPlay(rec);
	const n = p.count('path_winds_before_you');
	return n !== undefined && p.resolution('before_the_black_throne') ? String(n) : null;
}

// ── The blob ──

export interface TcuMissingPerson {
	code: string;
	/** Plays that picked up their trail at At Death's Doorstep. */
	trail: Tally;
	/** How they were lost at the estate, reached fates only, in book order. */
	fates: { fate: string; plays: Tally }[];
	/** Their standing when the veil parted at Union and Disillusion. */
	union: { alive: Tally; dead: Tally };
	any: boolean;
}

export interface TcuMemento {
	id: string;
	found: Tally;
	/** Only in Return to The Circle Undone. */
	returnTo: boolean;
}

export interface CampaignTcu extends CampaignBlobBase {
	/** Over plays with at least one lean. */
	allegianceRuns: SignatureRuns<AllegianceRun>;
	allegianceSources: SourceTally<AllegianceSide>[];
	/** The Price of Progress. */
	allegiance: {
		deceivingLodge: Tally;
		rescuedJosef: Tally;
		josefAlive: Tally;
		josefLostToMist: Tally;
	};
	missingPersons: TcuMissingPerson[];
	/** The base mementos, then the Return-to ones found at least once. */
	mementos: TcuMemento[];
	/** Distinct mementos found. */
	mementosCount: number;
	witchingHour: {
		acceptedFate: Tally;
		rejectedFate: Tally;
		spellBroken: Tally;
		spellCast: Tally;
	};
	/** `neverSeenAgain`: the party was lost and a fresh one carries on. */
	atDeathsDoorstep: { escaped: Tally; learnedNothing: Tally; neverSeenAgain: Tally };
	/** Disappearance at the Twilight Estate: the missing persons who disappeared into the mist (only
	 *  they can be found alive later), over every play and the plays with any, and the 3 plays that
	 *  left the most pieces of evidence behind per difficulty. */
	disappearance: {
		/** Plays whose log shows the prologue (no resolution is recorded for it). */
		played: Tally;
		intoTheMist: number;
		anyIntoTheMist: Tally;
		mostEvidence: RankedPlays;
	};
	secretName: { toldLodge: Tally; hidCoven: Tally };
	wagesOfSin: {
		/** The 3 plays that released the fewest heretics per difficulty (none is the best outcome). */
		fewestReleased: RankedPlays;
		survivedWatcher: Tally;
	};
	forTheGreaterGood: { openedPuzzleBox: Tally; guardianEmerged: Tally; guardianDefeated: Tally };
	innerCircle: { inducted: Tally; keptHidden: Tally };
	union: {
		sidedLodge: Tally;
		sidedCoven: Tally;
		lodgeTrueWork: Tally;
		sanfordPossesses: Tally;
		anettePossessed: Tally;
	};
	clutchesOfChaos: {
		askedAnette: Tally;
		arrestedAnette: Tally;
		anetteTaughtSpells: Tally;
		askedSanford: Tally;
		arrestedSanford: Tally;
		assumedControl: Tally;
		continuedAlone: Tally;
	};
	/** Before the Black Throne's endings, best first. */
	endings: FinaleEnding[];
	/** The 3 plays with the most tally marks under "The path winds before you" per difficulty. */
	mostPathWinds: RankedPlays;
}

function mementoIds(code: string): string[] {
	return (getCampaignLog(code)?.db.entries ?? [])
		.filter((e) => e.section === 'mementos')
		.map((e) => e.id);
}

export const buildTcu = defineCampaignBuilder<CampaignTcu>('tcu', (plays, log) => {
	const runs = plays.map((play) => {
		const run = allegianceRun(play);
		return { play, run, beads: run.beads };
	});

	const missingPersons = MISSING_PERSONS.map(({ code, trail }): TcuMissingPerson => {
		// Each missing person's log section is a notes section named after their card.
		const has = (p: Play, id: string) => p.has(`${code}.${id}`);
		const fates = TCU_FATES.map((fate) => ({
			fate,
			plays: tallyPlays(plays, (p) => has(p, fate))
		})).filter((f) => f.plays.total);
		const union = {
			alive: tallyPlays(plays, (p) => has(p, 'alive')),
			dead: tallyPlays(plays, (p) => has(p, 'dead'))
		};
		const trailed = tallyPlays(plays, (p) => has(p, trail));
		return {
			code,
			trail: trailed,
			fates,
			union,
			any: !!(trailed.total || fates.length || union.alive.total || union.dead.total)
		};
	});

	/** The missing persons a play left disappeared into the mist. */
	const intoTheMist = (p: Play) =>
		MISSING_PERSONS.filter(({ code }) => p.has(`${code}.disappeared_into_the_mist`)).length;

	const base = mementoIds('tcu');
	const mementos = [...base, ...mementoIds('rttcu').filter((id) => !base.includes(id))]
		.map((id) => ({
			id,
			found: tallyPlays(plays, (p) => p.has(`mementos.${id}`)),
			returnTo: !base.includes(id)
		}))
		.filter((m) => !m.returnTo || m.found.total);

	const endings = tallyFinaleEndings(plays, log, FINALE_ENDINGS);

	return {
		allegianceRuns: signatureSideRuns(
			runs.map((r) => r.run).filter((r) => r.beads.length),
			ALLEGIANCE_SIDES
		),
		allegianceSources: tallySources(ALLEGIANCE_SIDES, TCU_ALLEGIANCE_SOURCES, runs, {
			in_the_clutches_of_chaos: (p) =>
				reachedIndex(STORY_SCENARIOS, p) >= STORY_SCENARIOS.indexOf('in_the_clutches_of_chaos')
		}),
		allegiance: tallyNotes(plays, {
			deceivingLodge: 'deceiving_the_lodge',
			rescuedJosef: 'rescued_josef',
			josefAlive: 'josef_is_alive',
			josefLostToMist: 'josef_disappeared_into_the_mist'
		}),
		missingPersons,
		mementos,
		mementosCount: mementos.filter((m) => m.found.total).length,
		witchingHour: tallyNotes(plays, {
			acceptedFate: 'accepted_fate',
			rejectedFate: 'rejected_fate',
			spellBroken: 'witches_spell_broken',
			spellCast: 'witches_spell_cast'
		}),
		atDeathsDoorstep: tallyNotes(plays, {
			escaped: 'investigators_escaped_the_spectral_realm',
			learnedNothing: 'learned_nothing_of_the_lodges_schemes',
			neverSeenAgain: 'never_seen_again'
		}),
		disappearance: {
			played: tallyPlays(
				plays,
				(p) =>
					p.count('pieces_of_evidence') !== undefined ||
					MISSING_PERSONS.some(({ code }) => TCU_FATES.some((f) => p.has(`${code}.${f}`)))
			),
			intoTheMist: plays.reduce((n, p) => n + intoTheMist(p), 0),
			anyIntoTheMist: tallyPlays(plays, (p) => intoTheMist(p) > 0),
			mostEvidence: rankPlays(plays, (p) => p.count('pieces_of_evidence') ?? null, {
				order: 'most'
			})
		},
		secretName: tallyNotes(plays, {
			toldLodge: 'told_lodge_about_coven',
			hidCoven: 'hid_knowledge_of_coven'
		}),
		wagesOfSin: {
			fewestReleased: rankPlays(plays, (p) => p.count('heretics_released') ?? null, {
				order: 'fewest'
			}),
			survivedWatcher: tallyPlays(plays, (p) => p.has('survived_the_watchers_embrace'))
		},
		forTheGreaterGood: tallyNotes(plays, {
			openedPuzzleBox: 'discovered_how_to_open_the_puzzle_box',
			guardianEmerged: 'guardian_of_the_trap_emerged',
			guardianDefeated: 'guardian_of_the_trap_defeated'
		}),
		innerCircle: tallyNotes(plays, {
			inducted: 'inducted_into_the_inner_circle',
			keptHidden: 'kept_mementos_hidden'
		}),
		union: {
			...tallyNotes(plays, {
				sidedLodge: 'sided_with_the_lodge',
				sidedCoven: 'sided_with_the_coven',
				lodgeTrueWork: 'true_work_of_silver_twilight_lodge_has_begun',
				sanfordPossesses: 'carl_sanford_possesses_the_secrets_of_the_universe',
				anettePossessed: 'anette_mason_is_possessed_by_evil'
			})
		},
		clutchesOfChaos: tallyNotes(plays, {
			askedAnette: 'asked_anette_for_assistance',
			arrestedAnette: 'arrested_anette',
			anetteTaughtSpells: 'anette_taught_you_the_spells_of_old',
			askedSanford: 'asked_sanford_for_assistance',
			arrestedSanford: 'arrested_sanford',
			assumedControl: 'assumed_control_of_the_silver_twilight_lodge',
			continuedAlone: 'continued_alone'
		}),
		endings,
		mostPathWinds: rankPlays(plays, (p) => p.count('path_winds_before_you') ?? null, {
			order: 'most'
		})
	};
});
