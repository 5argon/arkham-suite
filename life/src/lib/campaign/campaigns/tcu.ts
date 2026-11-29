/** The Circle Undone per-campaign tallies, read from the campaign log. How far a play got and the
 *  Before the Black Throne version come from the Extra resolutions. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import type { EndingKind } from '../outcomes/clear-status';
import type { CampaignRecord } from '../records/campaign-record';
import {
	noteKey,
	readPlay,
	tallyNotes,
	tallyPlays,
	tallyValueRows,
	type Play
} from '../records/play';
import type { SignatureRuns } from '../utils/signature-runs';
import { extentOf, type Tally } from '../utils/tally';
import { defineCampaignBuilder, type CampaignBlobBase, type FinaleEnding } from './define';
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

/** Before the Black Throne's endings. Azathoth slumbering counts as the clean ending only without
 *  the Pipers or the Black Book, which are endings of their own. */
const FINALE_ENDINGS: { id: string; note: string; kind: EndingKind; resolution: string }[] = [
	{ id: 'clean', note: 'azathoth_slumbers', kind: 'best', resolution: 'R3' },
	{ id: 'black_book', note: 'signed_the_black_book', kind: 'best', resolution: 'R4' },
	{ id: 'pipers', note: 'lead_investigator_joins_pipers', kind: 'win', resolution: 'R2' },
	{ id: 'devoured', note: 'azathoth_devoured_the_universe', kind: 'loss', resolution: 'R1' }
];

function reachedEnding(p: Play, note: string): boolean {
	if (note !== 'azathoth_slumbers') return p.has(note);
	return p.has(note) && !p.has('lead_investigator_joins_pipers') && !p.has('signed_the_black_book');
}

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
	const ending = FINALE_ENDINGS.find((e) => reachedEnding(p, e.note));
	return {
		beads,
		totals: sideTotals(ALLEGIANCE_SIDES, beads),
		outcomeKey: ending ? noteKey(ending.note) : null,
		outcome: ending?.kind ?? null
	};
}

// ── Version axes (see VERSION_AXES) ──

/** Union and Disillusion's Beyond-the-Mist Cosmos (Act 3), chosen from the log: v. I sided with the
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
	/** Most pieces of evidence left behind in one play (the prologue count). */
	evidenceMax: number | null;
	secretName: { toldLodge: Tally; hidCoven: Tally };
	wagesOfSin: {
		/** Heretics released in one play, ascending. */
		hereticsReleased: { released: number; plays: Tally }[];
		hereticsReleasedMax: number | null;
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
		/** The four missing persons' standing, summed across plays. */
		survivors: { alive: number; dead: number };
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
}

function mementoIds(code: string): string[] {
	return (getCampaignLog(code)?.db.entries ?? [])
		.filter((e) => e.section === 'mementos')
		.map((e) => e.id);
}

export const buildTcu = defineCampaignBuilder<CampaignTcu>('tcu', (plays) => {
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

	const base = mementoIds('tcu');
	const mementos = [...base, ...mementoIds('rttcu').filter((id) => !base.includes(id))]
		.map((id) => ({
			id,
			found: tallyPlays(plays, (p) => p.has(`mementos.${id}`)),
			returnTo: !base.includes(id)
		}))
		.filter((m) => !m.returnTo || m.found.total);

	const endings = FINALE_ENDINGS.map(({ id, kind, note, resolution }): FinaleEnding => ({
		id,
		kind,
		resolutions: [resolution],
		tally: tallyPlays(plays, (p) => reachedEnding(p, note))
	}));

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
		evidenceMax: extentOf(plays.map((p) => p.count('pieces_of_evidence'))).max,
		secretName: tallyNotes(plays, {
			toldLodge: 'told_lodge_about_coven',
			hidCoven: 'hid_knowledge_of_coven'
		}),
		wagesOfSin: {
			hereticsReleased: tallyValueRows(plays, (p) => p.count('heretics_released')).map(
				({ value, tally }) => ({ released: value, plays: tally })
			),
			hereticsReleasedMax: extentOf(plays.map((p) => p.count('heretics_released'))).max,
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
			}),
			survivors: {
				alive: missingPersons.reduce((n, m) => n + m.union.alive.total, 0),
				dead: missingPersons.reduce((n, m) => n + m.union.dead.total, 0)
			}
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
		endings
	};
});
