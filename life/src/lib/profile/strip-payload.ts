/** Taking private things out of a profile: the names the player gave their campaigns and decks, when
 *  they played, or some of it, and the decks behind a count or an MLA run. */
import type { DateDetail, ProfileSettings } from '$lib/campaign/profile/profile-settings';
import type {
	MajorLeagueArkhamDeck,
	MajorLeagueArkhamPlay
} from '$lib/campaign/mla/major-league-arkham';
import type { ProfilePayload } from './profile-types';

type StripOptions = Pick<
	ProfileSettings,
	'stripCampaignNames' | 'stripDeckNames' | 'dateDetail' | 'showCountedDecks' | 'showCountedPlays'
>;

/** The fields that hold a date, wherever they are in a payload. */
const DATE_FIELDS: ReadonlySet<string> = new Set([
	'date',
	'finishDate',
	'startDate',
	'firstDate',
	'firstPlayed',
	'lastPlayed'
]);

function collectDates(value: unknown, into: Set<number>): void {
	if (!value || typeof value !== 'object') return;
	for (const [key, v] of Object.entries(value)) {
		if (typeof v === 'number' && DATE_FIELDS.has(key)) into.add(v);
		else collectDates(v, into);
	}
}

function mapDates<T>(value: T, place: (date: number) => number): T {
	if (Array.isArray(value)) return value.map((v) => mapDates(v, place)) as T;
	if (!value || typeof value !== 'object') return value;
	return Object.fromEntries(
		Object.entries(value).map(([key, v]) => [
			key,
			typeof v === 'number' && DATE_FIELDS.has(key) ? place(v) : mapDates(v, place)
		])
	) as T;
}

/** The start of a date's month or year, as the player's clock reads it, at noon UTC: the same month
 *  and year on any clock that opens the file. */
function periodStart(ms: number, detail: 'month' | 'year'): number {
	const d = new Date(ms);
	return Date.UTC(d.getFullYear(), detail === 'month' ? d.getMonth() : 0, 1, 12);
}

/** Every date loses what `detail` leaves out, and whatever sorts by date still does. With `none`
 *  each date becomes its place among them all, 1 for the earliest; with `month` or `year` it moves
 *  to the start of its month or year, a millisecond later for each earlier date in it. The decks'
 *  ids go too: ArkhamDB numbers its decks in the order they were made, and a deck on its site shows
 *  its day. */
function coarsenDates(payload: ProfilePayload, detail: Exclude<DateDetail, 'day'>): ProfilePayload {
	const { settings, ...rest } = payload;
	const dates = new Set<number>();
	collectDates(rest, dates);
	const places = new Map<number, number>();
	const seen = new Map<number, number>();
	for (const date of [...dates].sort((a, b) => a - b)) {
		if (detail === 'none') places.set(date, places.size + 1);
		else {
			const start = periodStart(date, detail);
			const n = seen.get(start) ?? 0;
			seen.set(start, n + 1);
			places.set(date, start + n);
		}
	}
	const out = mapDates(rest, (date) => places.get(date)!);
	const ids = new Map(out.deckHistory.map((d, i) => [d.id, `deck-${i + 1}`]));
	return {
		...out,
		deckHistory: out.deckHistory.map((d) => ({ ...d, id: ids.get(d.id)! })),
		insightDecks: out.insightDecks.map((d) => (d.id ? { ...d, id: ids.get(d.id) } : d)),
		dateDetail: detail,
		settings
	};
}

/** Which deck ran what goes, leaving only the counts. */
/** Each deck of the MLA runs a profile keeps, changed, or taken out where `change` gives nothing. */
function mapMlaDecks(
	payload: ProfilePayload,
	change: (deck: MajorLeagueArkhamDeck) => MajorLeagueArkhamDeck | undefined
): ProfilePayload {
	const seat = ({ deck, ...player }: MajorLeagueArkhamPlay['players'][number]) => {
		const next = deck && change(deck);
		return next ? { ...player, deck: next } : player;
	};
	return {
		...payload,
		majorLeagueArkham: payload.majorLeagueArkham.map((season) => ({
			...season,
			rounds: season.rounds.map((round) => ({
				...round,
				best: round.best.map((play) => ({
					...play,
					players: [seat(play.players[0]), seat(play.players[1])]
				}))
			}))
		}))
	};
}

function stripCountedDecks(payload: ProfilePayload): ProfilePayload {
	return {
		...mapMlaDecks(payload, () => undefined),
		deckHistory: payload.deckHistory.map(
			({
				weaknesses: _,
				splashes: __,
				extraDeck: ________,
				chosenCards: ___,
				chosenLater: ____,
				checks: _____,
				customized: ______,
				access: _______,
				...d
			}) => ({
				...d,
				cards: []
			})
		),
		insightDecks: payload.insightDecks.map(({ id: _, ...d }) => d)
	};
}

/** A tally's plays (`Tally.plays`), a win / loss record's `playRefs` and a standalone play's
 *  `playIndex`, wherever they are. */
function dropPlayRefs<T>(value: T): T {
	if (Array.isArray(value)) return value.map(dropPlayRefs) as T;
	if (!value || typeof value !== 'object') return value;
	const tally = 'byDifficulty' in value && 'total' in value;
	return Object.fromEntries(
		Object.entries(value).flatMap(([key, v]) =>
			key === 'playIndex' || key === 'playRefs' || (tally && key === 'plays' && Array.isArray(v))
				? []
				: [[key, dropPlayRefs(v)]]
		)
	) as T;
}

function stripCountedPlays(payload: ProfilePayload): ProfilePayload {
	return { ...dropPlayRefs(payload), playIds: [], playDifficulties: [] };
}

/** What each option takes out. A widget shows a campaign without a title by its campaign's name, and
 *  a deck without a name by its investigator. */
export function stripPayload(payload: ProfilePayload, options: StripOptions): ProfilePayload {
	let out = payload;
	if (options.stripCampaignNames)
		out = {
			...out,
			campaigns: out.campaigns.map((c) => ({ ...c, title: null })),
			calendar: out.calendar.map((e) => ({ ...e, title: null })),
			usedOnce: Object.fromEntries(
				Object.entries(out.usedOnce).map(([code, u]) => [code, { ...u, campaignTitle: null }])
			),
			deckHistory: out.deckHistory.map((d) => ({
				...d,
				campaign: d.campaign && { ...d.campaign, title: null }
			}))
		};
	if (options.stripDeckNames)
		out = mapMlaDecks(
			{ ...out, deckHistory: out.deckHistory.map((d) => ({ ...d, name: null })) },
			(deck) => ({ ...deck, name: null, description: '' })
		);
	if (!options.showCountedDecks) out = stripCountedDecks(out);
	if (options.showCountedPlays === false) out = stripCountedPlays(out);
	if (options.dateDetail !== 'day') out = coarsenDates(out, options.dateDetail);
	return out;
}
