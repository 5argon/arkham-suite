/** The Campaign Archive list: filter → sort → paginate. */
import { cardByCode } from '$lib/card-data';
import type { ClearState } from '$lib/campaign/outcomes/clear-status';
import { DIFFICULTY_ORDER } from '$lib/campaign/utils/difficulty';

import {
	distinctHands,
	resolvePlayerCount,
	resolveSoloType,
	rosterByCode,
	rosterTier,
	rosterCodes,
	epicCampaigns,
	epicOf,
	type CampaignRecord,
	type DatabaseDocument,
	type Difficulty,
	type SoloType
} from './document';
import { recordClearState } from './record-clear-state';
import { campaignName } from './record-names';
import {
	draftFilterOf,
	draftFilters,
	effectiveDate,
	filterIn,
	paginate,
	resolvedParticipants,
	type DraftFilter,
	type ResolvedPlayer
} from './repository';

export interface ListCampaign {
	id: string;
	title: string;
	campaignCode: string;
	difficulty: Difficulty;
	/** Resolved head count, or null when unspecified. */
	playerCount: number | null;
	/** An epic campaign whose campaigns had different head counts: the fewest and the most. */
	playerCountRange: { min: number; max: number } | null;
	draft: boolean;
	/** How many of the row's campaigns have a photo attached: one at most, but an epic campaign's row
	 *  counts every campaign of it. */
	photoCount: number;
	startDate: number | null;
	finishDate: number | null;
	/** null = no outcome recorded (in progress, abandoned, or no campaign log). */
	outcome: ClearState | null;
	/** Cleared with a `bestWin` ending. */
	reachedBestWin: boolean;
	soloType: SoloType | null;
	/** Distinct deck hands, for "Solo X-Handed". */
	soloHands: number;
	players: ResolvedPlayer[];
	decks: { id: string; investigatorCode: string; alternateFrontCode: string | null }[];
	/** An Epic Campaign's row, standing for all of its campaigns: its id and campaigns, first first.
	 *  The row is named after the epic; its id is its last campaign's, its start the first one's, its
	 *  outcome, difficulty and player count the last one's, its players and investigators everyone's.
	 *  Player counts that differ show as a range. */
	epic?: { id: string; campaigns: { id: string; campaignCode: string }[] };
}

/** 'cleared' = any win, 'attempted' = lose, 'unknown' = no outcome recorded. */
export type OutcomeFilter = 'cleared' | 'special' | 'attempted' | 'unknown';

export type ListSort = 'date' | 'campaign' | 'difficulty';

export interface ListParams {
	page: number;
	pageSize: number;
	name: string;
	sort: ListSort;
	campaigns?: string[];
	/** Roster player codes; matches when any participant is selected. */
	players?: string[];
	/** Investigator codes; matches when any deck used one (either front). */
	investigators?: string[];
	outcomes?: OutcomeFilter[];
	playerCounts?: number[];
	solo?: SoloType[];
	draftModes?: DraftFilter[];
}

/** Filter choices, from the whole archive so they don't change with the page. */
export interface FilterOptions {
	campaigns: { code: string; name: string }[];
	players: { playerCode: string; name: string; iconCardCode: string }[];
	investigators: { code: string; name: string }[];
	playerCounts: number[];
	soloTypes: SoloType[];
	draftModes: DraftFilter[];
}

export interface ListResult {
	campaigns: ListCampaign[];
	totalCount: number;
	filterOptions: FilterOptions;
	/** Every matching id across pages, for Export All. An Epic Campaign brings all of its campaigns. */
	filteredIds: string[];
}

const playerCountOf = (c: CampaignRecord) =>
	resolvePlayerCount(c.playerCount, c.participants.length);
const soloTypeOf = (c: CampaignRecord) =>
	resolveSoloType(c.playerCount, c.participants.length, c.multiHanded);

function buildFilterOptions(doc: DatabaseDocument): FilterOptions {
	const roster = rosterCodes(doc);
	const byPlayerCode = rosterByCode(doc);
	const campaignCodes = new Set<string>();
	const playerCodeList = new Set<string>();
	const invCodes = new Set<string>();
	const counts = new Set<number>();
	const soloTypes = new Set<SoloType>();
	for (const c of doc.campaigns) {
		if (c.campaignCode) campaignCodes.add(c.campaignCode);
		for (const p of c.participants) if (roster.has(p.playerCode)) playerCodeList.add(p.playerCode);
		for (const d of c.decks) invCodes.add(d.investigator.investigatorCode);
		const pc = playerCountOf(c);
		if (pc != null) counts.add(pc);
		const st = soloTypeOf(c);
		if (st) soloTypes.add(st);
	}
	const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
	return {
		campaigns: [...campaignCodes].map((code) => ({ code, name: campaignName(code) })).sort(byName),
		players: [...playerCodeList]
			.map((playerCode) => {
				const r = byPlayerCode.get(playerCode);
				return { playerCode, name: r?.name ?? playerCode, iconCardCode: r?.iconCardCode ?? '' };
			})
			.sort(
				(a, b) => rosterTier(doc, a.playerCode) - rosterTier(doc, b.playerCode) || byName(a, b)
			),
		investigators: [...invCodes]
			.map((code) => ({ code, name: cardByCode(code)?.name ?? code }))
			.sort(byName),
		playerCounts: [...counts].sort((a, b) => a - b),
		soloTypes: (['true-solo', 'multi-handed'] as SoloType[]).filter((t) => soloTypes.has(t)),
		draftModes: draftFilters(doc.campaigns)
	};
}

const SORTS: Record<ListSort, (a: CampaignRecord, b: CampaignRecord) => number> = {
	date: (a, b) => effectiveDate(b) - effectiveDate(a),
	campaign: (a, b) =>
		campaignName(a.campaignCode).localeCompare(campaignName(b.campaignCode)) ||
		effectiveDate(b) - effectiveDate(a),
	difficulty: (a, b) =>
		DIFFICULTY_ORDER.indexOf(a.difficulty) - DIFFICULTY_ORDER.indexOf(b.difficulty)
};

export function listData(doc: DatabaseDocument, params: ListParams): ListResult {
	let items = doc.campaigns.slice();
	if (params.name) {
		const needle = params.name.toLowerCase();
		items = items.filter((c) => c.title.toLowerCase().includes(needle));
	}
	items = filterIn(items, params.campaigns, (c) => c.campaignCode);
	items = filterIn(items, params.players, (c) => c.participants.map((p) => p.playerCode));
	items = filterIn(items, params.investigators, (c) =>
		c.decks.flatMap(({ investigator: { investigatorCode, alternateFrontCode } }) =>
			alternateFrontCode ? [investigatorCode, alternateFrontCode] : [investigatorCode]
		)
	);
	items = filterIn(items, params.outcomes, (c) => recordClearState(c).state ?? 'unknown');
	items = filterIn(items, params.playerCounts, playerCountOf);
	items = filterIn(items, params.solo, soloTypeOf);
	items = filterIn(items, params.draftModes, draftFilterOf);
	items.sort(SORTS[params.sort] ?? SORTS.date);

	// An Epic Campaign is one row, where its first matching campaign sorts.
	const rows: CampaignRecord[][] = [];
	const epicsListed = new Set<string>();
	for (const c of items) {
		const epic = epicOf(doc, c.id);
		if (!epic) rows.push([c]);
		else if (!epicsListed.has(epic.id)) {
			epicsListed.add(epic.id);
			rows.push(epicCampaigns(doc, epic));
		}
	}

	const campaigns = paginate(rows, params.page, params.pageSize).map((row): ListCampaign => {
		const c = row.at(-1)!;
		const epic = epicOf(doc, c.id);
		const resolved = row.map((r) => resolvedParticipants(doc, r));
		const players = [
			...new Map(resolved.flatMap((r) => r.players).map((p) => [p.playerCode, p])).values()
		];
		// An investigator who carries on through an Epic Campaign is shown once.
		const decks = [
			...new Map(
				resolved
					.flatMap((r) => r.decks)
					.map((d) => [
						`${d.investigator.investigatorCode}/${d.investigator.alternateFrontCode ?? ''}`,
						d
					])
			).values()
		];
		const counts = row.map(playerCountOf).filter((n) => n != null);
		const fewest = Math.min(...counts);
		const most = Math.max(...counts);
		const { state: outcome, reachedBestWin } = recordClearState(c);
		return {
			id: c.id,
			title: epic?.title ?? c.title,
			campaignCode: c.campaignCode,
			difficulty: c.difficulty,
			playerCount: playerCountOf(c),
			playerCountRange: fewest < most ? { min: fewest, max: most } : null,
			draft: row.some((r) => r.draft),
			photoCount: row.filter((r) => !!r.photo).length,
			startDate: row[0].startDate,
			finishDate: c.finishDate,
			outcome,
			reachedBestWin,
			soloType: soloTypeOf(c),
			soloHands: distinctHands(c.decks),
			players,
			decks: decks.map((d) => ({
				id: d.id,
				investigatorCode: d.investigator.investigatorCode,
				alternateFrontCode: d.investigator.alternateFrontCode
			})),
			...(epic
				? {
						epic: {
							id: epic.id,
							campaigns: row.map((r) => ({ id: r.id, campaignCode: r.campaignCode }))
						}
					}
				: {})
		};
	});

	return {
		campaigns,
		totalCount: rows.length,
		filterOptions: buildFilterOptions(doc),
		filteredIds: rows.flat().map((c) => c.id)
	};
}
