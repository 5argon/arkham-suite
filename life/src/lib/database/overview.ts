/** What the open database holds, in numbers. */
import { allRecords, rosterUids, type DatabaseDocument } from './document';

export interface DatabaseOverview {
	campaigns: number;
	standalones: number;
	/** Deck chains with a decklist, wherever they were recorded. */
	decks: number;
	/** The owner included. */
	players: number;
	playGroups: number;
	bookmarks: number;
	/** The earliest and latest date on a campaign (ms since epoch); null when none has one. */
	campaignDates: { first: number; last: number } | null;
}

export function databaseOverview(doc: DatabaseDocument): DatabaseOverview {
	const records = allRecords(doc);
	const roster = rosterUids(doc);
	const dates = doc.campaigns
		.flatMap((c) => [c.startDate, c.finishDate])
		.filter((date) => date != null);
	return {
		campaigns: doc.campaigns.length,
		standalones: doc.standalones.length,
		decks: [...records.flatMap((r) => r.decks), ...doc.freeDecks].filter((d) => d.versions.length)
			.length,
		players: roster.size,
		playGroups: doc.playGroups.length,
		bookmarks: doc.bookmarks.length,
		campaignDates: dates.length ? { first: Math.min(...dates), last: Math.max(...dates) } : null
	};
}
