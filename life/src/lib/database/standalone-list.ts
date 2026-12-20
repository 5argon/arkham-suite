/** The Standalone Archive list: filter → sort → paginate. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';

import { standaloneVerdict, type StandaloneVerdict } from '$lib/campaign/outcomes/standalone-clear';
import { RESERVED, firstString } from '$lib/campaign/records/recorded-state';
import { DIFFICULTY_ORDER } from '$lib/campaign/utils/difficulty';
import { mlaRunIssues } from '$lib/campaign/mla/mla-rules';

import {
	distinctHands,
	resolvePlayerCount,
	resolveSoloType,
	type DatabaseDocument,
	type Difficulty,
	type SoloType,
	type StandaloneRecord
} from './document';
import { scenarioTitle } from './record-names';
import {
	draftFilterOf,
	draftFilters,
	effectiveDate,
	filterIn,
	paginate,
	type DraftFilter
} from './repository';

export interface ListStandalone {
	id: string;
	title: string;
	scenario: string;
	scenarioName: string;
	source: StandaloneRecord['source'];
	difficulty: Difficulty;
	/** Resolved head count, or null when unspecified. */
	playerCount: number | null;
	draft: boolean;
	/** A photo is attached. */
	hasPhoto: boolean;
	soloType: SoloType | null;
	/** Distinct deck hands, for "Solo X-Handed". */
	soloHands: number;
	finishDate: number | null;
	/** null = no resolution recorded. */
	verdict: StandaloneVerdict | null;
	/** One per deck, so the same investigator can appear twice. */
	decks: { id: string; investigatorCode: string }[];
	/** The Major League Arkham season a round was played for. */
	mlaSeason: number | null;
	/** An MLA run that breaks its season's rules, so it doesn't count as an MLA run on the profile yet. */
	mlaBreaksRules: boolean;
}

export type StandaloneVerdictFilter = StandaloneVerdict | 'unknown';

export type StandaloneSort = 'date' | 'name' | 'difficulty';

export interface StandaloneListParams {
	page: number;
	pageSize: number;
	name: string;
	sort: StandaloneSort;
	sources?: string[];
	difficulties?: string[];
	verdicts?: string[];
	draftModes?: DraftFilter[];
}

export interface StandaloneFilterOptions {
	sources: StandaloneRecord['source'][];
	difficulties: Difficulty[];
	verdicts: StandaloneVerdictFilter[];
	draftModes: DraftFilter[];
}

export interface StandaloneListResult {
	items: ListStandalone[];
	totalCount: number;
	filteredIds: string[];
	filterOptions: StandaloneFilterOptions;
}

function toListItem(s: StandaloneRecord): ListStandalone {
	const resolution = s.logs.find(
		(l) => l.section === RESERVED.scenarioResolution && l.key === s.scenario
	);
	const log = getCampaignLog(s.campaignCode);
	return {
		id: s.id,
		title: s.title,
		scenario: s.scenario,
		scenarioName: scenarioTitle(log, s.scenario),
		source: s.source,
		difficulty: s.difficulty,
		playerCount: resolvePlayerCount(s.playerCount, s.participants.length),
		draft: s.draft,
		hasPhoto: !!s.photo,
		soloType: resolveSoloType(s.playerCount, s.participants.length, s.multiHanded),
		soloHands: distinctHands(s.decks),
		finishDate: s.finishDate,
		verdict: standaloneVerdict(
			resolution && firstString(resolution.args),
			log?.db.scenarioMeta?.find((m) => m.id === s.scenario)?.resolutionOutcomes
		),
		decks: s.decks.map((d) => ({ id: d.id, investigatorCode: d.investigator.investigatorCode })),
		mlaSeason: s.majorLeagueArkham?.season ?? null,
		mlaBreaksRules: mlaRunIssues(s).length > 0
	};
}

function buildFilterOptions(all: ListStandalone[]): StandaloneFilterOptions {
	const sources = new Set(all.map((s) => s.source));
	const difficulties = new Set(all.map((s) => s.difficulty));
	const verdicts = new Set(all.map((s) => s.verdict ?? 'unknown'));
	return {
		sources: [...sources].sort(),
		difficulties: DIFFICULTY_ORDER.filter((d) => difficulties.has(d)),
		verdicts: (['won', 'lost', 'unknown'] as const).filter((v) => verdicts.has(v)),
		draftModes: draftFilters(all)
	};
}

export function standaloneListData(
	doc: DatabaseDocument,
	params: StandaloneListParams
): StandaloneListResult {
	const all = doc.standalones
		.slice()
		.sort((a, b) => effectiveDate(b) - effectiveDate(a))
		.map(toListItem);
	let items = all;
	if (params.name) {
		const n = params.name.toLowerCase();
		items = items.filter(
			(s) => s.title.toLowerCase().includes(n) || s.scenarioName.toLowerCase().includes(n)
		);
	}
	items = filterIn(items, params.sources, (s) => s.source);
	items = filterIn(items, params.difficulties, (s) => s.difficulty);
	items = filterIn(items, params.verdicts, (s) => s.verdict ?? 'unknown');
	items = filterIn(items, params.draftModes, draftFilterOf);
	if (params.sort === 'name') items = [...items].sort((a, b) => a.title.localeCompare(b.title));
	else if (params.sort === 'difficulty')
		items = [...items].sort(
			(a, b) => DIFFICULTY_ORDER.indexOf(a.difficulty) - DIFFICULTY_ORDER.indexOf(b.difficulty)
		);
	return {
		items: paginate(items, params.page, params.pageSize),
		totalCount: items.length,
		filteredIds: items.map((s) => s.id),
		filterOptions: buildFilterOptions(all)
	};
}
