/**
 * The Dream-Eaters threads that span both campaigns: play mode, the Black Cat, the Silver Key,
 * Randolph Carter and the combined epilogue. A Dream-Quest (tdea) or Web of Dreams (tdeb) record
 * holds its own log plus the sibling's notes transcribed into `rec.linked`, so a play reads the same
 * from either campaign page.
 */
import { HALF_CAMPAIGN_KEY, INTERCONNECTED_KEY, noteKey } from '../records/log-keys';
import type { Play } from '../records/play';
import { bumpTally, emptyTally, ensureTally, extentOf, type Tally } from '../utils/tally';

export const TDEA_FAMILY = 'tdea';
export const TDEB_FAMILY = 'tdeb';
/** Perspective family → its sibling. */
export const TDE_SIBLING: Record<string, string> = { tdea: TDEB_FAMILY, tdeb: TDEA_FAMILY };

/** The Dream-Quest's final outcome, one per play: the epilogue matrix row. */
export const TDE_MATRIX_ROWS = [
	'nyarlathoteps_invasion_has_begun',
	'dreamers_awoke',
	'dreamers_stayed_in_dreamlands_forever',
	'dreamers_traveled_beneath_the_monastery'
] as const;
/** The Web of Dreams' final outcome, one per play: the epilogue matrix column. */
export const TDE_MATRIX_COLS = [
	'bridge_was_completed',
	'returned_to_reality',
	'never_escaped',
	'still_in_the_dreamlands'
] as const;

export type EpilogueVerdict = 'win' | 'partial' | 'loss';
// prettier-ignore
/** Only Epilogue 1 is a total loss; the "averted one form of destruction, but not the other"
 *  cells are partial. */
const EPILOGUE_VERDICT: Record<number, EpilogueVerdict> = {
	1: 'loss', 2: 'partial', 3: 'partial', 4: 'partial',
	5: 'partial', 6: 'win', 7: 'win', 8: 'win',
	9: 'partial', 10: 'win', 11: 'win', 12: 'win',
	13: 'partial', 14: 'win', 15: 'win', 16: 'win'
};

/** Epilogue 1–16 for a 0-based (row, col) cell. */
export function epilogueNumber(row: number, col: number): number {
	return row * TDE_MATRIX_COLS.length + col + 1;
}

export function epilogueVerdict(n: number): EpilogueVerdict {
	return EPILOGUE_VERDICT[n] ?? 'partial';
}

// `at_your_side` is recorded at The Black Cat and again at The Great Ones.
const CAT_AT_SIDE = [noteKey('black_cat_at_your_side'), noteKey('black_cat_at_your_side_2')];
const CAT_ABANDONED = noteKey('you_asked_for_it');
const CAT_KNOWS_TRUTH = noteKey('black_cat_knows_the_truth');
const CAT_SEARCHING = noteKey('black_cat_is_searching_for_the_truth');
const CAT_HAS_HUNCH = noteKey('black_cat_has_a_hunch');
/** The Web of Dreams half campaign, played without the cat. */
const CAT_ON_YOUR_OWN = noteKey('on_your_own');

/** The messages given to the cat, in trail order, and which campaign's log records each. */
const CAT_MESSAGES: { id: string; side: 'a' | 'b' | 'both' }[] = [
	{ id: 'black_cat_delivered_news', side: 'a' },
	{ id: 'black_cat_shared_knowledge_of_the_dreamlands', side: 'a' },
	{ id: 'black_cat_spoke_of_nyarlathotep', side: 'a' },
	{ id: 'black_cat_spoke_of_atlach_nacha', side: 'a' },
	{ id: 'threaten_black_cat', side: 'a' },
	{ id: 'black_cat_warned_the_others', side: 'both' },
	{ id: 'black_cat_requested_aid', side: 'b' },
	{ id: 'black_cat_shared_knowledge_of_the_underworld', side: 'b' }
];
const catMessagesOn = (side: 'a' | 'b') =>
	CAT_MESSAGES.filter((c) => c.side === side || c.side === 'both').map((c) => noteKey(c.id));

const SILVER_KEY = noteKey('possess_silver_key');
const TDEA_RANDOLPH = {
	savedByCarter: noteKey('saved_by_randolph_carter'),
	eludedCapture: noteKey('randolph_eluded_capture'),
	captured: noteKey('randolph_was_captured'),
	survivedVoyage: noteKey('randolph_survived_the_voyage'),
	diedVoyage: noteKey('randolph_did_not_survive_the_voyage')
};
const TDEB_RANDOLPH = {
	escapedAlone: noteKey('randolph_escaped_hospital_alone'),
	escapedWithInvestigators: noteKey('randolph_escaped_hospital_with_investigators'),
	survivedDescent: noteKey('randolph_survived_descent'),
	diedDescent: noteKey('randolph_did_not_survive_descent')
};
/** Killed by the cats of Ulthar: a loss whatever the epilogue cell. */
const BROKEN_LAW = noteKey('broken_the_law_of_ulthar');

export interface TdeCatMessage {
	/** A `campaign_notes` id. */
	note: string;
	/** The campaign whose log holds the note's text. */
	family: string;
	plays: Tally;
}

export interface CampaignTdeShared {
	playMode: { interconnected: Tally; half: Tally; unspecified: Tally };
	/** Interconnected plays only. */
	matrix: {
		/** Epilogue number (1–16) → plays. */
		cells: Record<number, Tally>;
		/** Plays with only one side's final outcome (the linked log is incomplete). */
		awaitingLinked: Tally;
		resolved: Tally;
		killedByCats: Tally;
	};
	blackCat: {
		// One terminal disposition per play: the first that applies of on your own, abandoned,
		// distrustful, with the Dream-Quest, with the Web of Dreams, unresolved.
		withDreamQuest: Tally;
		withWebOfDreams: Tally;
		abandoned: Tally;
		distrustful: Tally;
		onYourOwn: Tally;
		/** Interconnected plays with no disposition recorded. */
		unresolved: Tally;
		hadHunch: Tally;
		searched: Tally;
		/** The messages given to the cat, in trail order; only those given at least once. */
		trail: TdeCatMessage[];
	};
	/** `withDreamQuest`: the Key ended with the Dream-Quest party. */
	silverKey: { obtained: Tally; withDreamQuest: Tally };
	randolph: Record<keyof typeof TDEA_RANDOLPH | keyof typeof TDEB_RANDOLPH, Tally>;
}

const NONE: ReadonlySet<string> = new Set();

function firstIndex(logs: ReadonlySet<string>, ids: readonly string[]): number {
	return ids.findIndex((id) => logs.has(noteKey(id)));
}

/** The shared view of one perspective family's plays. */
export function buildTdeShared(plays: readonly Play[], family: string): CampaignTdeShared {
	const playMode = { interconnected: emptyTally(), half: emptyTally(), unspecified: emptyTally() };
	const matrix = {
		cells: {} as Record<number, Tally>,
		awaitingLinked: emptyTally(),
		resolved: emptyTally(),
		killedByCats: emptyTally()
	};
	const cat = {
		withDreamQuest: emptyTally(),
		withWebOfDreams: emptyTally(),
		abandoned: emptyTally(),
		distrustful: emptyTally(),
		onYourOwn: emptyTally(),
		unresolved: emptyTally(),
		hadHunch: emptyTally(),
		searched: emptyTally()
	};
	const messages: Record<string, Tally> = {};
	const silverKey = { obtained: emptyTally(), withDreamQuest: emptyTally() };
	const randolphKeys = { ...TDEA_RANDOLPH, ...TDEB_RANDOLPH };
	const randolph = Object.fromEntries(
		Object.keys(randolphKeys).map((k) => [k, emptyTally()])
	) as CampaignTdeShared['randolph'];

	for (const p of plays) {
		const own = p.rec.recorded.recordedLogs ?? NONE;
		const linked = p.rec.linked ?? NONE;
		// The Dream-Quest (a) and Web of Dreams (b) logs, whichever side this record is.
		const a = family === TDEA_FAMILY ? own : linked;
		const b = family === TDEA_FAMILY ? linked : own;
		const inEither = (k: string) => a.has(k) || b.has(k);
		const bump = (t: Tally) => bumpTally(t, p.difficulty);

		const interconnected = own.has(INTERCONNECTED_KEY);
		if (interconnected) bump(playMode.interconnected);
		else if (own.has(HALF_CAMPAIGN_KEY)) bump(playMode.half);
		else bump(playMode.unspecified);

		if (interconnected) {
			const row = firstIndex(a, TDE_MATRIX_ROWS);
			const col = firstIndex(b, TDE_MATRIX_COLS);
			if (a.has(BROKEN_LAW)) bump(matrix.killedByCats);
			if (row >= 0 && col >= 0) {
				bump((matrix.cells[epilogueNumber(row, col)] ??= emptyTally()));
				bump(matrix.resolved);
			} else if (row >= 0 || col >= 0) {
				bump(matrix.awaitingLinked);
			}
		}

		if (b.has(CAT_ON_YOUR_OWN)) bump(cat.onYourOwn);
		else if (inEither(CAT_ABANDONED)) bump(cat.abandoned);
		else if (a.has(CAT_KNOWS_TRUTH)) bump(cat.distrustful);
		else if (CAT_AT_SIDE.some((k) => a.has(k))) bump(cat.withDreamQuest);
		else if (CAT_AT_SIDE.some((k) => b.has(k))) bump(cat.withWebOfDreams);
		else if (interconnected) bump(cat.unresolved);
		if (inEither(CAT_HAS_HUNCH)) bump(cat.hadHunch);
		if (b.has(CAT_SEARCHING)) bump(cat.searched);
		for (const { id, side } of CAT_MESSAGES) {
			const k = noteKey(id);
			const given = side === 'a' ? a.has(k) : side === 'b' ? b.has(k) : inEither(k);
			if (given) bump(ensureTally(messages, id));
		}

		if (inEither(SILVER_KEY)) bump(silverKey.obtained);
		if (a.has(SILVER_KEY)) bump(silverKey.withDreamQuest);

		for (const [field, k] of Object.entries(TDEA_RANDOLPH))
			if (a.has(k)) bump(randolph[field as keyof typeof TDEA_RANDOLPH]);
		for (const [field, k] of Object.entries(TDEB_RANDOLPH))
			if (b.has(k)) bump(randolph[field as keyof typeof TDEB_RANDOLPH]);
	}

	const trail = CAT_MESSAGES.filter(({ id }) => messages[id]).map(({ id, side }) => ({
		note: id,
		family: side === 'b' ? TDEB_FAMILY : TDEA_FAMILY,
		plays: messages[id]
	}));
	return { playMode, matrix, blackCat: { ...cat, trail }, silverKey, randolph };
}

/** A running count kept in a `count` section, over the plays that recorded it. */
export interface CountTrack {
	plays: number;
	max: number | null;
	min: number | null;
	total: number;
	/** Mean per recording play, to one decimal; null when none recorded it. */
	avg: number | null;
}

/** The final count of each play that recorded the section. */
export function countValues(plays: readonly Play[], section: string): number[] {
	return plays.map((p) => p.count(section)).filter((v): v is number => v !== undefined);
}

export function countTrack(values: readonly number[]): CountTrack {
	const total = values.reduce((sum, v) => sum + v, 0);
	return {
		plays: values.length,
		...extentOf(values),
		total,
		avg: values.length ? Math.round((total / values.length) * 10) / 10 : null
	};
}

export interface TdeLinkedTopic {
	/** Black Cat / matrix / Silver Key / Randolph; labelled by the editor. */
	id: string;
	/** The sibling log's keys to transcribe under this topic. */
	keys: string[];
}

const TDEA_TOPICS: TdeLinkedTopic[] = [
	{ id: 'matrix', keys: TDE_MATRIX_ROWS.map(noteKey) },
	{
		id: 'blackCat',
		keys: [...CAT_AT_SIDE, CAT_HAS_HUNCH, CAT_KNOWS_TRUTH, CAT_ABANDONED, ...catMessagesOn('a')]
	},
	{ id: 'silverKey', keys: [SILVER_KEY] },
	{ id: 'randolph', keys: Object.values(TDEA_RANDOLPH) }
];
const TDEB_TOPICS: TdeLinkedTopic[] = [
	{ id: 'matrix', keys: TDE_MATRIX_COLS.map(noteKey) },
	{
		id: 'blackCat',
		keys: [...CAT_AT_SIDE, CAT_HAS_HUNCH, CAT_SEARCHING, CAT_ABANDONED, ...catMessagesOn('b')]
	},
	{ id: 'silverKey', keys: [SILVER_KEY] },
	{ id: 'randolph', keys: Object.values(TDEB_RANDOLPH) }
];

/** What a record of `family` transcribes from its sibling's log, by topic. */
export function linkedTopicsFor(family: string): TdeLinkedTopic[] {
	return family === TDEA_FAMILY ? TDEB_TOPICS : TDEA_TOPICS;
}
