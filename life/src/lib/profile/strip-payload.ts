/** Taking private things out of a profile: the names the player gave their campaigns and decks, when
 *  they played, and which decks are behind a count. */
import type { ProfileSettings } from '$lib/campaign/profile/profile-settings';
import type { ProfilePayload } from './profile-types';

type StripOptions = Pick<
	ProfileSettings,
	'stripCampaignNames' | 'stripDeckNames' | 'stripDates' | 'hideCountedDecks'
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

/** Every date becomes its place among them all, 1 for the earliest, so whatever sorts by date still
 *  does. The years go, since they are dates. So do the decks' ids: ArkhamDB numbers its decks in the
 *  order they were made. */
function stripDates(payload: ProfilePayload): ProfilePayload {
	const { settings, ...rest } = payload;
	const dates = new Set<number>();
	collectDates(rest, dates);
	const places = new Map([...dates].sort((a, b) => a - b).map((date, i) => [date, i + 1]));
	const out = mapDates(rest, (date) => places.get(date)!);
	const ids = new Map(out.deckHistory.map((d, i) => [d.id, `deck-${i + 1}`]));
	return {
		...out,
		deckHistory: out.deckHistory.map((d) => ({ ...d, id: ids.get(d.id)! })),
		insightDecks: out.insightDecks.map((d) => (d.id ? { ...d, id: ids.get(d.id) } : d)),
		datesStripped: true,
		settings
	};
}

/** Which deck ran what goes, leaving only the counts. */
function stripCountedDecks(payload: ProfilePayload): ProfilePayload {
	return {
		...payload,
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
		out = { ...out, deckHistory: out.deckHistory.map((d) => ({ ...d, name: null })) };
	if (options.hideCountedDecks) out = stripCountedDecks(out);
	if (options.stripDates) out = stripDates(out);
	return out;
}
