/** The Dunwich Legacy per-scenario tallies. */
import type { CampaignRecord } from '../records/campaign-record';
import { dwlWonLostForever } from '../outcomes/clear-status';
import { readPlay, tallyNotes, tallyPlays, type Play } from '../records/play';
import type { Tally } from '../utils/tally';
import { bumpTally, emptyTally } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import {
	recentWeaknessDraws,
	tallyWeaknessDraws,
	type WeaknessDraw
} from '../records/random-weaknesses';

const EXTRACURRICULAR = 'extracurricular_activity';
const UNDIMENSIONED = 'undimensioned_and_unseen';
/** The scenarios whose Extra tab records random basic weaknesses drawn. */
export const DWL_RANDOM_WEAKNESS_SCENARIOS = [UNDIMENSIONED] as const;
const HOUSE_ALWAYS_WINS = 'the_house_always_wins';

/** The three kidnapped scholars; `code` is their Ally story card. */
export const DWL_PERSONS: { id: string; code: string }[] = [
	{ id: 'warren_rice', code: '02061' },
	{ id: 'francis_morgan', code: '02080' },
	{ id: 'henry_armitage', code: '02040' }
];

/** The allies who can be sacrificed at Blood on the Altar; `code` is the card recorded in the
 *  `sacrificed` section. */
export const DWL_SACRIFICE_ALLIES: { id: string; code: string }[] = [
	...DWL_PERSONS,
	{ id: 'zebulon_whateley', code: '02217' },
	{ id: 'earl_sawyer', code: '02218' }
];

const NOTE = {
	necTook: 'took_necronomicon',
	necDestroyed: 'destroyed_necronomicon',
	necFailed: 'failed_to_recover_necronomicon',
	necStolen: 'necronomicon_stolen',
	silasKilled: 'killed_silas_bishop',
	silasRestored: 'restored_silas_bishop',
	silasBanished: 'banished_silas_bishop',
	broodEscaped: 'brood_escaped',
	noBroodEscaped: 'no_brood_escaped',
	calmed: 'calmed_townsfolk',
	warned: 'warned_townsfolk',
	enteredGate: 'entered_the_gate',
	yogEscaped: 'yog_sothoth_escaped',
	closedTear: 'closed_tear',
	yogFled: 'yog_sothoth_fled',
	yogBecameOne: 'yog_sothoth_became_one_with_reality'
} as const;

export interface DwlPersonTally {
	rescued: Tally;
	/** Plays that left them kidnapped at their own scenario. */
	leftKidnapped: Tally;
	/** Rescued, then kidnapped again on a lost Essex County Express / Miskatonic Museum. */
	snatchedAgain: Tally;
}

export interface CampaignDwl extends CampaignBlobBase {
	persons: Record<string, DwlPersonTally>;
	sacrifices: Record<string, { survived: Tally; sacrificed: Tally }>;
	silas: { killed: Tally; restored: Tally; banished: Tally };
	necronomicon: { took: Tally; destroyed: Tally; failed: Tally; stolen: Tally };
	/** Extra: how the Miskatonic Museum was entered. */
	miskatonicApproach: { brokeIn: Tally; spokeToAdam: Tally };
	/** The 3 plays with the fewest broods escaped, per difficulty. */
	fewestBroodsEscaped: RankedPlays;
	townsfolk: { calmed: Tally; warned: Tally };
	/** Extra: the subject's random basic weaknesses drawn at Undimensioned and Unseen's setup,
	 *  newest first. */
	randomizedWeaknesses: WeaknessDraw[];
	/** The same by card (reprints folded), each with the plays that drew it. */
	randomWeaknesses: Record<string, Tally>;
	wda: { enteredGate: Tally; yogEscaped: Tally };
	/** Lost in Time and Space's endings by the note each records, best first. */
	finaleEndings: FinaleEnding[];
	/** Plays that finished Act 4 with nobody left to resolve it: a win that writes the same note as
	 *  the loss, known only from the Extra `final_act` choice. */
	wonLostForever: Tally;
	/** The epilogue read after a win: peaceful when the townsfolk were calmed. */
	epilogue: { peaceful: Tally; ominous: Tally };
}

/** Whether the opener was played before or after the other one; null unless both are in the route. */
export function openerPositionFromRecord(
	rec: CampaignRecord,
	scenarioId: string
): 'first' | 'second' | null {
	const route = rec.route ?? [];
	const self = route.indexOf(scenarioId);
	const other = route.indexOf(scenarioId === EXTRACURRICULAR ? HOUSE_ALWAYS_WINS : EXTRACURRICULAR);
	if (self < 0 || other < 0) return null;
	return self < other ? 'first' : 'second';
}

/** The Ascending the Hill version a play faced, from the Silas and Necronomicon notes; null if the
 *  play never reached Where Doom Awaits. */
export function ascendingHillVersionFromRecord(rec: CampaignRecord): 'v1' | 'v2' | 'v3' | null {
	const p = readPlay(rec);
	if (!p.has(NOTE.enteredGate) && !p.has(NOTE.yogEscaped)) return null;
	if (p.has(NOTE.silasRestored)) return 'v1';
	if (p.has(NOTE.necFailed) || p.has(NOTE.necStolen)) return 'v2';
	return 'v3';
}

function broodsEscaped(p: Play): number | null {
	if (p.has(NOTE.noBroodEscaped)) return 0;
	return p.has(NOTE.broodEscaped) ? (p.count(NOTE.broodEscaped) ?? 0) : null;
}

export const buildDwl = defineCampaignBuilder<CampaignDwl>('dwl', (plays, log) => {
	const wonLostForever = (p: Play) => dwlWonLostForever(log, p.rec.recorded, p.rec.scenarioChoices);

	const persons: Record<string, DwlPersonTally> = {};
	for (const { id } of DWL_PERSONS) {
		const rescued = (p: Play) => p.has(`${id}_rescued`);
		const kidnapped = (p: Play) => p.has(`${id}_kidnapped`);
		persons[id] = {
			rescued: tallyPlays(plays, rescued),
			leftKidnapped: tallyPlays(plays, (p) => kidnapped(p) && !rescued(p)),
			snatchedAgain: tallyPlays(plays, (p) => rescued(p) && kidnapped(p))
		};
	}

	const sacrifices: CampaignDwl['sacrifices'] = {};
	for (const { id, code } of DWL_SACRIFICE_ALLIES) {
		const t = (sacrifices[id] = { survived: emptyTally(), sacrificed: emptyTally() });
		for (const p of plays) {
			if (p.has(`${id}_survived`)) bumpTally(t.survived, p);
			if (p.items('sacrificed').has(code)) bumpTally(t.sacrificed, p);
		}
	}

	const approach = (value: string) =>
		tallyPlays(plays, (p) => p.choice('the_miskatonic_museum', 'approach') === value);

	const won = (p: Play) => p.has(NOTE.closedTear) || p.has(NOTE.yogFled) || wonLostForever(p);

	return {
		persons,
		sacrifices,
		silas: tallyNotes(plays, {
			killed: NOTE.silasKilled,
			restored: NOTE.silasRestored,
			banished: NOTE.silasBanished
		}),
		necronomicon: tallyNotes(plays, {
			took: NOTE.necTook,
			destroyed: NOTE.necDestroyed,
			failed: NOTE.necFailed,
			stolen: NOTE.necStolen
		}),
		miskatonicApproach: { brokeIn: approach('broke_in'), spokeToAdam: approach('spoke_to_adam') },
		fewestBroodsEscaped: rankPlays(plays, broodsEscaped, { order: 'fewest' }),
		townsfolk: tallyNotes(plays, { calmed: NOTE.calmed, warned: NOTE.warned }),
		randomizedWeaknesses: recentWeaknessDraws(plays, UNDIMENSIONED),
		randomWeaknesses: tallyWeaknessDraws(plays, DWL_RANDOM_WEAKNESS_SCENARIOS),
		wda: tallyNotes(plays, { enteredGate: NOTE.enteredGate, yogEscaped: NOTE.yogEscaped }),
		finaleEndings: tallyFinaleEndings(plays, log, [
			{ id: 'fled', resolutions: ['R3'], ending: NOTE.yogFled },
			{ id: 'closed', resolutions: ['R1'], ending: NOTE.closedTear },
			{
				id: 'became_one',
				resolutions: ['no_resolution'],
				ending: NOTE.yogBecameOne
			}
		]),
		wonLostForever: tallyPlays(plays, wonLostForever),
		epilogue: {
			peaceful: tallyPlays(plays, (p) => won(p) && p.has(NOTE.calmed)),
			ominous: tallyPlays(plays, (p) => won(p) && !p.has(NOTE.calmed))
		}
	};
});
