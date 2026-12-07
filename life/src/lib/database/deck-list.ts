/** The Decks page: every deck chain one roster member played, wherever it was recorded, filtered,
 *  sorted and paginated. */
import type { CardCode } from '@5argon/arkham-kohaku';
import {
	canonCardCode,
	countsFor,
	canonInvestigator,
	deckFrontCode,
	investigatorClass,
	investigatorName
} from '$lib/campaign/decks/card-identity';
import { deckChainXp } from '$lib/campaign/decks/deck-career';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';

import {
	allPlayers,
	isStandaloneRecord,
	type DatabaseDocument,
	type DeckInvestigator,
	type DeckVersion,
	type Difficulty
} from './document';
import { campaignName } from './record-names';
import type { DeckSource } from '$lib/profile/profile-types';
import { filterIn, paginate } from './repository';

/** Where a deck was recorded. */
export type { DeckSource };
export const DECK_SOURCES: readonly DeckSource[] = ['campaign', 'standalone', 'detached'];

export interface ListDeck {
	id: string;
	source: DeckSource;
	/** The campaign or standalone it was played in; null for a detached deck. */
	record: {
		id: string;
		title: string;
		campaignCode: string;
		difficulty: Difficulty;
		draft: boolean;
	} | null;
	/** The record's finish date, else its start date; a detached deck's own date. */
	date: number | null;
	investigator: DeckInvestigator;
	/** Every printing and parallel of the investigator folded together. */
	investigatorCode: CardCode;
	cls: string;
	/** The latest version's name; empty for an investigator recorded without a deck. */
	name: string;
	upgrades: number;
	xp: number;
	versions: DeckVersion[];
}

/** What a chain's versions say, read once per versions list. */
interface ChainSummary {
	name: string;
	upgrades: number;
	xp: number;
	/** Canonical codes every card in any version counts for. */
	cards: Set<CardCode>;
}

const summaries = new WeakMap<DeckVersion[], ChainSummary>();

function summarize(versions: DeckVersion[]): ChainSummary {
	let s = summaries.get(versions);
	if (!s) {
		const parsed = parseDeckVersions({ versions });
		const cards = new Set<CardCode>();
		for (const v of parsed)
			for (const [code] of v.entries) for (const counted of countsFor(code)) cards.add(counted);
		s = {
			name: (parsed.at(-1)?.name ?? '').trim(),
			upgrades: Math.max(0, parsed.length - 1),
			xp: deckChainXp(parsed),
			cards
		};
		summaries.set(versions, s);
	}
	return s;
}

/** The latest version's name; empty for an investigator recorded without a deck. */
export function chainName(versions: DeckVersion[]): string {
	return summarize(versions).name;
}

function listDeck(
	deck: { id: string; investigator: DeckInvestigator; versions: DeckVersion[] },
	source: DeckSource,
	record: ListDeck['record'],
	date: number | null
): ListDeck {
	const front = deckFrontCode(deck.investigator);
	const { name, upgrades, xp } = summarize(deck.versions);
	return {
		id: deck.id,
		source,
		record,
		date,
		investigator: deck.investigator,
		investigatorCode: canonInvestigator(front),
		cls: investigatorClass(front),
		name,
		upgrades,
		xp,
		versions: deck.versions
	};
}

/** Every deck a roster member owns: campaign and standalone decks (drafts too), then detached decks. */
export function decksOf(doc: DatabaseDocument, ownerCode: string): ListDeck[] {
	const out: ListDeck[] = [];
	for (const r of [...doc.campaigns, ...doc.standalones]) {
		const source: DeckSource = isStandaloneRecord(r) ? 'standalone' : 'campaign';
		const record = {
			id: r.id,
			title: r.title,
			campaignCode: r.campaignCode,
			difficulty: r.difficulty,
			draft: r.draft
		};
		for (const d of r.decks) {
			if (d.ownerCode === ownerCode)
				out.push(listDeck(d, source, record, r.finishDate ?? r.startDate ?? null));
		}
	}
	for (const d of doc.freeDecks) {
		if (d.ownerCode === ownerCode) out.push(listDeck(d, 'detached', null, d.date));
	}
	return out;
}

/** How many decks each player owns, in all and of each kind, in roster order. */
export function deckCounts(
	doc: DatabaseDocument
): ({ playerCode: string; decks: number } & Record<DeckKind, number>)[] {
	const counts = new Map(
		allPlayers(doc).map((p) => [
			p.playerCode,
			{ decks: 0, archive: 0, detached: 0, investigator: 0 }
		])
	);
	const bump = (playerCode: string | null, kind: DeckKind) => {
		const c = playerCode != null ? counts.get(playerCode) : undefined;
		if (!c) return;
		c.decks++;
		c[kind]++;
	};
	for (const r of [...doc.campaigns, ...doc.standalones])
		for (const d of r.decks)
			bump(d.ownerCode, deckKind({ source: 'campaign', versions: d.versions }));
	for (const d of doc.freeDecks)
		bump(d.ownerCode, deckKind({ source: 'detached', versions: d.versions }));
	return [...counts].map(([playerCode, c]) => ({ playerCode, ...c }));
}

export type DeckSort = 'date' | 'investigator' | 'xp' | 'upgrades' | 'name';
export const DECK_SORTS: readonly DeckSort[] = ['date', 'investigator', 'xp', 'upgrades', 'name'];

/** What a deck is: tied to a campaign or standalone of the Campaign Archive (`archive`), with or
 *  without its decklist, `detached` from it with its decklist, or a detached `investigator` recorded
 *  without one. */
export type DeckKind = 'archive' | 'detached' | 'investigator';
export const DECK_KINDS: readonly DeckKind[] = ['archive', 'detached', 'investigator'];

export function deckKind(d: Pick<ListDeck, 'source' | 'versions'>): DeckKind {
	if (d.source !== 'detached') return 'archive';
	return d.versions.length ? 'detached' : 'investigator';
}

export interface DeckListParams {
	page: number;
	pageSize: number;
	/** Matches the deck name, the investigator or the campaign title. */
	name: string;
	sort: DeckSort;
	/** Canonical investigator codes. */
	investigators?: string[];
	classes?: string[];
	/** Card codes; a deck matches when any version ran any printing of any of them. */
	cards?: string[];
	sources?: DeckSource[];
	/** Campaign codes; only campaign decks match. */
	campaigns?: string[];
	/** One kind of deck, or all of them. */
	kind?: DeckKind | null;
}

/** The values the filters can offer: only those some deck has. */
export interface DeckFilterOptions {
	investigators: CardCode[];
	/** Canonical codes of every card in any version of any deck. */
	cards: CardCode[];
	classes: string[];
	campaigns: { code: string; name: string }[];
	sources: DeckSource[];
}

/** The name a deck goes by in the list: its own, else its investigator's. */
export function deckDisplayName(d: ListDeck): string {
	return d.name || investigatorName(d.investigatorCode);
}

const byDateDesc = (a: ListDeck, b: ListDeck) => (b.date ?? -Infinity) - (a.date ?? -Infinity);

const SORTS: Record<DeckSort, (a: ListDeck, b: ListDeck) => number> = {
	date: (a, b) => byDateDesc(a, b) || deckDisplayName(a).localeCompare(deckDisplayName(b)),
	investigator: (a, b) =>
		investigatorName(a.investigatorCode).localeCompare(investigatorName(b.investigatorCode)) ||
		a.investigatorCode.localeCompare(b.investigatorCode) ||
		byDateDesc(a, b),
	xp: (a, b) => b.xp - a.xp || byDateDesc(a, b),
	upgrades: (a, b) => b.upgrades - a.upgrades || byDateDesc(a, b),
	name: (a, b) => deckDisplayName(a).localeCompare(deckDisplayName(b)) || byDateDesc(a, b)
};

/** The campaign of a campaign deck; a standalone's catalogue is not a campaign played. */
function campaignOf(d: ListDeck): string | null {
	return (d.source === 'campaign' && d.record?.campaignCode) || null;
}

function matchesName(d: ListDeck, needle: string): boolean {
	return [d.name, investigatorName(d.investigatorCode), d.record?.title ?? ''].some((s) =>
		s.toLowerCase().includes(needle)
	);
}

function filterOptions(decks: ListDeck[]): DeckFilterOptions {
	const investigators = [...new Set(decks.map((d) => d.investigatorCode))].sort((a, b) =>
		investigatorName(a).localeCompare(investigatorName(b))
	);
	const campaignCodes = new Set(decks.flatMap((d) => campaignOf(d) ?? []));
	const cards = new Set<CardCode>();
	for (const d of decks) for (const code of summarize(d.versions).cards) cards.add(code);
	return {
		investigators,
		cards: [...cards].sort(),
		classes: [...new Set(decks.map((d) => d.cls))].sort(),
		campaigns: [...campaignCodes]
			.map((code) => ({ code, name: campaignName(code) }))
			.sort((a, b) => a.name.localeCompare(b.name)),
		sources: DECK_SOURCES.filter((s) => decks.some((d) => d.source === s))
	};
}

export function deckListData(
	doc: DatabaseDocument,
	ownerCode: string,
	params: DeckListParams
): {
	items: ListDeck[];
	totalCount: number;
	allCount: number;
	/** Every matching deck with a decklist, across pages, for exporting them all. */
	exportableIds: string[];
	options: DeckFilterOptions;
} {
	const all = decksOf(doc, ownerCode);
	let decks = all;
	const needle = params.name.trim().toLowerCase();
	if (needle) decks = decks.filter((d) => matchesName(d, needle));
	decks = filterIn(decks, params.investigators, (d) => d.investigatorCode);
	decks = filterIn(decks, params.classes, (d) => d.cls);
	decks = filterIn(decks, params.sources, (d) => d.source);
	decks = filterIn(decks, params.campaigns, campaignOf);
	if (params.kind) decks = decks.filter((d) => deckKind(d) === params.kind);
	if (params.cards?.length) {
		const wanted = params.cards.map(canonCardCode);
		decks = decks.filter((d) => {
			const cards = summarize(d.versions).cards;
			return wanted.some((code) => cards.has(code));
		});
	}
	const sorted = [...decks].sort(SORTS[params.sort] ?? SORTS.date);
	return {
		items: paginate(sorted, params.page, params.pageSize),
		totalCount: sorted.length,
		allCount: all.length,
		exportableIds: sorted.filter((d) => d.versions.length > 0).map((d) => d.id),
		options: filterOptions(all)
	};
}
