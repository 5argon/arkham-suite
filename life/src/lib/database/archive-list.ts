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
	draft: boolean;
	/** A photo is attached. */
	hasPhoto: boolean;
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
	/** Every matching id across pages, for Export All. */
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

	const campaigns = paginate(items, params.page, params.pageSize).map((c): ListCampaign => {
		const { players, decks } = resolvedParticipants(doc, c);
		const { state: outcome, reachedBestWin } = recordClearState(c);
		return {
			id: c.id,
			title: c.title,
			campaignCode: c.campaignCode,
			difficulty: c.difficulty,
			playerCount: playerCountOf(c),
			draft: c.draft,
			hasPhoto: !!c.photo,
			startDate: c.startDate,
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
			}))
		};
	});

	return {
		campaigns,
		totalCount: items.length,
		filterOptions: buildFilterOptions(doc),
		filteredIds: items.map((c) => c.id)
	};
}
