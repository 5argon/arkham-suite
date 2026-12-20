/** The `/standalones` profile section: every standalone scenario the subject played, folded per
 *  scenario: its Standalone Archives (`doc.standalones`) and the side stories played inside their
 *  campaigns, with scenario metadata from the catalogue in campaign-data. */
import { numberedHands, resolvePlayerCount, type StandaloneRecord } from '$lib/database/document';
import { scenarioName } from '../records/campaign-log-source';
import { readExtras } from '../records/extra-fields';
import { deckExperience, xpRangeTier } from '../utils/deck-experience';
import { orderResolutions } from '../utils/resolutions';
import { scenarioMeta, type ResolutionVerdict } from '../utils/scenario-meta';
import { isVictoryDisplay } from '../utils/scenario-reward';
import { bumpTally, emptyTally, type Tally } from '../utils/tally';
import { standaloneVerdict, type StandaloneVerdict } from './standalone-clear';

export interface StandaloneArchiveStat {
	scenario: string;
	/** A Scenario Pack, or a campaign scenario played standalone. */
	source: 'pack' | 'campaign';
	/** The campaign-data catalogue the scenario loads from: `side` or the host campaign's code. */
	catalogueCode: string;
	name: string;
	/** False for a scenario that rewards flat Experience instead of a victory display. */
	victoryDisplay: boolean;
	/** Has no win in Standalone Mode; won and lost stay 0. */
	unwinnable: boolean;
	/** Standalone Archives and side-story plays together. */
	plays: Tally;
	/** Plays recorded as their own Standalone Archive. */
	archivePlays: number;
	/** Side-story plays inside a campaign, and those of them that were lost. */
	insertedPlays: number;
	insertedLost: number;
	/** The same per campaign family, most plays first. */
	insertions: { family: string; plays: number; lost: number }[];
	won: number;
	lost: number;
	/** The won and the lost plays by difficulty. */
	wins: Tally;
	losses: Tally;
	/** Every first-choice resolution, in book order. */
	resolutions: string[];
	/** The resolutions reached, including any outside `resolutions`. */
	visited: string[];
	tallies: Record<string, Tally>;
	/** What each resolution of `resolutions` and `visited` counts as: won, lost or neither. */
	verdicts: Record<string, StandaloneVerdict | null>;
	/** Also holds the reward of an Experience scenario. Null when none was recorded. */
	bestVictoryDisplay: number | null;
	bestEarnedXp: number | null;
	/** Every deck of its Standalone Archives (side-stories bring their campaign's), newest first. */
	decks: StandaloneDeck[];
	/** The lowest deck XP tier that won. */
	bestWinTier: number | null;
	/** Every play, newest first; undated plays last. */
	history: StandalonePlay[];
}

/** A deck played in Standalone Mode: its experience and XP tier (null at or over the 50 XP cap). */
export interface StandaloneDeck {
	/** Joins the deck history. */
	id: string;
	xp: number;
	tier: number | null;
	won: boolean;
}

/** One standalone play. */
export interface StandalonePlay {
	/** ms since epoch. */
	date: number | null;
	difficulty: string;
	resolution: string | null;
	/** Null when no resolution was recorded, or the scenario cannot be won. */
	verdict: StandaloneVerdict | null;
	/** One per deck. */
	investigators: string[];
	/** The campaign family it was played inside as a side story; null for a Standalone Archive. */
	hostFamily: string | null;
	/** That campaign's id, to open its log sheet. */
	hostId?: string;
	/** Its place in the logs segment's `playIds`, which counts behind a count list. */
	playIndex?: number;
	/** How many players (a side-story's campaign's); null when not said. */
	players: number | null;
	/** A 1-player play where one person piloted several decks. */
	multiHanded?: true;
	/** Its hands, once numbered. */
	hands?: number;
}

/** A side story played inside a campaign, from that campaign's Extra tab. */
export interface InsertedStandalonePlay {
	scenario: string;
	difficulty: string;
	date: number | null;
	resolution: string | null;
	victoryDisplay: number | null;
	investigators: string[];
	hostFamily: string;
	hostId?: string;
	players: number | null;
	multiHanded?: true;
	hands?: number;
}

interface Acc {
	plays: Tally;
	archivePlays: number;
	insertions: Map<string, { plays: number; lost: number }>;
	won: number;
	lost: number;
	wins: Tally;
	losses: Tally;
	tallies: Map<string, Tally>;
	bestVictoryDisplay: number | null;
	bestEarnedXp: number | null;
	decks: (StandaloneDeck & { date: number | null })[];
	bestWinTier: number | null;
	source: 'pack' | 'campaign';
	catalogueCode: string;
	/** The scenario's curated resolution outcomes, when a numbered resolution is not always a win. */
	outcomes?: Record<string, ResolutionVerdict>;
	history: StandalonePlay[];
}

const numberOf = (v: string | undefined): number | null => (v === undefined ? null : Number(v));

/** Each deck's experience and tier, from its latest version. */
function recordDecks(
	record: StandaloneRecord,
	xpByCode: Map<string, number>
): { id: string; xp: number; tier: number | null }[] {
	return record.decks.flatMap((deck) => {
		const latest = [...deck.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex).at(-1);
		if (!latest) return [];
		const xp = deckExperience(latest.ahdbJson, xpByCode);
		return [{ id: deck.id, xp, tier: xpRangeTier(xp)?.tier ?? null }];
	});
}

/** Folds one play into its scenario's accumulator; returns its verdict. */
function addPlay(
	acc: Acc,
	play: Omit<StandalonePlay, 'verdict'> & { victoryDisplay: number | null },
	playIndex?: number
): StandaloneVerdict | null {
	const { resolution } = play;
	const who = { difficulty: play.difficulty, rec: { playIndex } };
	bumpTally(acc.plays, who);
	const verdict = standaloneVerdict(resolution, acc.outcomes);
	if (resolution) {
		let t = acc.tallies.get(resolution);
		if (!t) acc.tallies.set(resolution, (t = emptyTally()));
		bumpTally(t, who);
	}
	if (play.victoryDisplay != null)
		acc.bestVictoryDisplay = Math.max(acc.bestVictoryDisplay ?? 0, play.victoryDisplay);
	if (verdict === 'won') {
		acc.won += 1;
		bumpTally(acc.wins, who);
	} else if (verdict === 'lost') {
		acc.lost += 1;
		bumpTally(acc.losses, who);
	}
	acc.history.push({
		date: play.date,
		difficulty: play.difficulty,
		resolution,
		verdict,
		investigators: play.investigators,
		hostFamily: play.hostFamily,
		...(play.hostId ? { hostId: play.hostId } : {}),
		...(playIndex !== undefined ? { playIndex } : {}),
		players: play.players,
		...(play.multiHanded ? { multiHanded: true as const } : {}),
		...(play.hands ? { hands: play.hands } : {})
	});
	return verdict;
}

/** A scenario's aggregate before its first play: every count zero, nothing reached. */
export function unplayedStandaloneStat(
	catalogueCode: string,
	scenario: string
): StandaloneArchiveStat {
	const meta = scenarioMeta(catalogueCode, scenario);
	const unwinnable = meta?.standaloneUnwinnable ?? false;
	const resolutions = meta?.resolutions ?? [];
	return {
		scenario,
		source: catalogueCode === 'side' ? 'pack' : 'campaign',
		catalogueCode,
		name: scenarioName(catalogueCode, scenario),
		victoryDisplay: isVictoryDisplay(catalogueCode, scenario),
		unwinnable,
		plays: emptyTally(),
		archivePlays: 0,
		insertedPlays: 0,
		insertedLost: 0,
		insertions: [],
		won: 0,
		lost: 0,
		wins: emptyTally(),
		losses: emptyTally(),
		resolutions,
		visited: [],
		tallies: {},
		verdicts: Object.fromEntries(
			resolutions.map((r) => [
				r,
				unwinnable ? null : standaloneVerdict(r, meta?.resolutionOutcomes)
			])
		),
		bestVictoryDisplay: null,
		bestEarnedXp: null,
		decks: [],
		bestWinTier: null,
		history: []
	};
}

/** A play's player count, multi-handed (and its numbered hands) only when one player. */
export const playersOf = (
	players: number | null | undefined,
	multiHanded: boolean | undefined,
	hands?: number
): { players: number | null; multiHanded?: true; hands?: number } => ({
	players: players ?? null,
	...(players === 1 && multiHanded ? { multiHanded: true as const } : {}),
	...(players === 1 && multiHanded && hands ? { hands } : {})
});

/**
 * One aggregate per scenario played, most played first. `xpByCode` is each card's printed level.
 * `inserted` are side stories played inside campaigns; they have no deck XP tier of their own.
 */
export function buildStandaloneArchives(
	records: StandaloneRecord[],
	xpByCode: Map<string, number>,
	inserted: readonly InsertedStandalonePlay[] = [],
	/** A play's index in the profile's `playIds`, by its campaign's (or its own) id. */
	playIndexOf: (id: string | undefined) => number | undefined = () => undefined
): StandaloneArchiveStat[] {
	const byScenario = new Map<string, Acc>();
	const accFor = (scenario: string, source: Acc['source'], catalogueCode: string): Acc => {
		let acc = byScenario.get(scenario);
		if (!acc) {
			acc = {
				plays: emptyTally(),
				archivePlays: 0,
				insertions: new Map(),
				won: 0,
				lost: 0,
				wins: emptyTally(),
				losses: emptyTally(),
				tallies: new Map(),
				bestVictoryDisplay: null,
				bestEarnedXp: null,
				decks: [],
				bestWinTier: null,
				source,
				catalogueCode,
				outcomes: scenarioMeta(catalogueCode, scenario)?.resolutionOutcomes,
				history: []
			};
			byScenario.set(scenario, acc);
		}
		return acc;
	};

	for (const rec of records) {
		const scenario = rec.scenario;
		if (!scenario) continue;
		const acc = accFor(scenario, rec.source, rec.campaignCode);
		acc.archivePlays += 1;
		const extras = readExtras(rec.logs, scenario);
		const verdict = addPlay(
			acc,
			{
				date: rec.finishDate ?? null,
				difficulty: rec.difficulty,
				resolution: extras.resolution ?? null,
				victoryDisplay: numberOf(extras.xp),
				investigators: rec.decks.map((d) => d.investigator.investigatorCode),
				hostFamily: null,
				...playersOf(
					resolvePlayerCount(rec.playerCount, rec.participants.length),
					rec.multiHanded,
					numberedHands(rec.multiHanded, rec.decks)
				)
			},
			playIndexOf(rec.id)
		);
		const earned = numberOf(extras.earnedXp);
		if (earned != null) acc.bestEarnedXp = Math.max(acc.bestEarnedXp ?? 0, earned);

		const decks = recordDecks(rec, xpByCode);
		for (const d of decks)
			acc.decks.push({ ...d, won: verdict === 'won', date: rec.finishDate ?? null });
		// A play's tier is its highest deck's.
		const tiers = decks.flatMap((d) => (d.tier == null ? [] : [d.tier]));
		if (verdict === 'won' && tiers.length) {
			const tier = Math.max(...tiers);
			acc.bestWinTier = acc.bestWinTier == null ? tier : Math.min(acc.bestWinTier, tier);
		}
	}

	for (const play of inserted) {
		const acc = accFor(play.scenario, 'pack', 'side');
		let host = acc.insertions.get(play.hostFamily);
		if (!host) acc.insertions.set(play.hostFamily, (host = { plays: 0, lost: 0 }));
		host.plays += 1;
		if (addPlay(acc, play, playIndexOf(play.hostId)) === 'lost') host.lost += 1;
	}

	const out: StandaloneArchiveStat[] = [];
	for (const [scenario, acc] of byScenario) {
		const meta = scenarioMeta(acc.catalogueCode, scenario);
		const all = meta?.resolutions ?? [];
		const unwinnable = meta?.standaloneUnwinnable ?? false;
		const visited = orderResolutions(new Set(acc.tallies.keys()), all);
		const tallies: Record<string, Tally> = {};
		for (const [r, t] of acc.tallies) tallies[r] = t;
		const insertions = [...acc.insertions]
			.map(([family, host]) => ({ family, ...host }))
			.sort((a, b) => b.plays - a.plays || a.family.localeCompare(b.family));
		out.push({
			scenario,
			source: acc.source,
			catalogueCode: acc.catalogueCode,
			name: scenarioName(acc.catalogueCode, scenario),
			victoryDisplay: isVictoryDisplay(acc.catalogueCode, scenario),
			unwinnable,
			plays: acc.plays,
			archivePlays: acc.archivePlays,
			insertedPlays: insertions.reduce((n, i) => n + i.plays, 0),
			insertedLost: unwinnable ? 0 : insertions.reduce((n, i) => n + i.lost, 0),
			insertions: unwinnable ? insertions.map((i) => ({ ...i, lost: 0 })) : insertions,
			won: unwinnable ? 0 : acc.won,
			lost: unwinnable ? 0 : acc.lost,
			wins: unwinnable ? emptyTally() : acc.wins,
			losses: unwinnable ? emptyTally() : acc.losses,
			resolutions: all,
			visited,
			tallies,
			verdicts: Object.fromEntries(
				[...new Set([...all, ...visited])].map((r) => [
					r,
					unwinnable ? null : standaloneVerdict(r, acc.outcomes)
				])
			),
			bestVictoryDisplay: acc.bestVictoryDisplay,
			bestEarnedXp: acc.bestEarnedXp,
			decks: acc.decks
				.sort((a, b) => (b.date ?? -Infinity) - (a.date ?? -Infinity))
				.map((d) => ({ id: d.id, xp: d.xp, tier: d.tier, won: !unwinnable && d.won })),
			bestWinTier: unwinnable ? null : acc.bestWinTier,
			history: acc.history
				.map((h) => (unwinnable ? { ...h, verdict: null } : h))
				.sort((a, b) => (b.date ?? -Infinity) - (a.date ?? -Infinity))
		});
	}
	return out.sort((a, b) => b.plays.total - a.plays.total || a.name.localeCompare(b.name));
}
