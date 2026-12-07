/**
 * Decks from an arkham.build data export (Settings → export of everything it keeps). The file holds
 * every version of every deck the visitor has there: ArkhamDB decks they linked, decks in their
 * arkham.build account and decks kept only in that browser. Each upgrade chain can become a free
 * deck. A chain that shares a version with a deck already on record is that deck: a campaign or
 * standalone deck is never touched, a free deck can take the versions the file has beyond it.
 */
import type { CardCode } from '@5argon/arkham-kohaku';
import {
	canonInvestigator,
	deckFrontCode,
	investigatorClass,
	investigatorName
} from '$lib/campaign/decks/card-identity';
import { deckChainXp } from '$lib/campaign/decks/deck-career';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import { investigatorFromAhdbDeck } from '$lib/components/archive/edit/deck-records';

import { chainKeys } from './deck-identity';
import {
	allRecords,
	isStandaloneRecord,
	resolveParticipant,
	type CampaignParticipant,
	type DatabaseDocument,
	type DeckInvestigator,
	type DeckVersion,
	type Difficulty,
	type FreeDeckRecord
} from './document';

/** Where arkham.build kept the deck. */
export type ArkhamBuildStorage = 'arkhamdb' | 'account' | 'browser';

export interface ArkhamBuildChain {
	/** The latest version's id. */
	id: string;
	storage: ArkhamBuildStorage;
	investigator: DeckInvestigator;
	/** Oldest first. */
	versions: DeckVersion[];
	name: string;
	/** Every printing and parallel of the investigator folded together. */
	investigatorCode: CardCode;
	cls: string;
	upgrades: number;
	xp: number;
	/** The first version's creation, ms since epoch. */
	createdAt: number | null;
	/** The latest version's last edit, ms since epoch. */
	updatedAt: number | null;
	/** What arkham.build finds wrong with the latest version (`too_few_cards`…); null when legal. */
	problem: string | null;
	/** The latest version's tags, without the class names ArkhamDB adds by itself. */
	tags: string[];
}

export interface ArkhamBuildExport {
	chains: ArkhamBuildChain[];
	/** Deck versions in the file. */
	versionCount: number;
	/** Entries that are not a readable deck. */
	unreadable: number;
}

/** The file is not an arkham.build data export. */
export class ArkhamBuildFileError extends Error {}

interface RawDeck {
	id: number | string;
	investigator_code: string;
	slots: Record<string, number>;
	name?: string;
	meta?: string;
	tags?: string | null;
	problem?: string | null;
	source?: string | null;
	previous_deck?: number | string | null;
	next_deck?: number | string | null;
	date_creation?: string;
	date_update?: string;
}

const CLASS_TAGS = new Set(['guardian', 'seeker', 'rogue', 'mystic', 'survivor', 'neutral']);

function isRecord(v: unknown): v is Record<string, unknown> {
	return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isDeck(v: unknown): v is RawDeck {
	return (
		isRecord(v) &&
		(typeof v.id === 'number' || (typeof v.id === 'string' && v.id !== '')) &&
		typeof v.investigator_code === 'string' &&
		isRecord(v.slots)
	);
}

function ms(date: unknown): number | null {
	const t = typeof date === 'string' ? Date.parse(date) : NaN;
	return Number.isFinite(t) ? t : null;
}

function storageOf(source: unknown): ArkhamBuildStorage {
	if (source === 'arkhamdb') return 'arkhamdb';
	if (source === 'account') return 'account';
	return 'browser';
}

function tagsOf(tags: unknown): string[] {
	if (typeof tags !== 'string') return [];
	const out = tags
		.split(/[\s,]+/)
		.map((t) => t.trim())
		.filter((t) => t !== '' && !CLASS_TAGS.has(t.toLowerCase()));
	return [...new Set(out)];
}

const link = (id: unknown): string | null =>
	typeof id === 'number' || (typeof id === 'string' && id !== '') ? String(id) : null;

/** Every upgrade chain in an arkham.build data export. Throws `ArkhamBuildFileError` on any other
 *  file. */
export function readArkhamBuildExport(value: unknown): ArkhamBuildExport {
	const decks =
		isRecord(value) && isRecord(value.data) && isRecord(value.data.data)
			? value.data.data.decks
			: undefined;
	if (!isRecord(decks)) throw new ArkhamBuildFileError('No arkham.build decks in this file');

	const byId = new Map<string, RawDeck>();
	let unreadable = 0;
	for (const v of Object.values(decks)) {
		if (isDeck(v)) byId.set(String(v.id), v);
		else unreadable++;
	}

	// A chain's head has no next version in the file. Walk back through previous versions; a version
	// already taken or a loop ends the walk.
	const taken = new Set<string>();
	const chains: ArkhamBuildChain[] = [];
	for (const [id, deck] of byId) {
		const next = link(deck.next_deck);
		if (next && byId.has(next)) continue;
		const newestFirst: RawDeck[] = [];
		let at: string | null = id;
		while (at && byId.has(at) && !taken.has(at)) {
			taken.add(at);
			const d: RawDeck = byId.get(at)!;
			newestFirst.push(d);
			at = link(d.previous_deck);
		}
		chains.push(toChain(id, newestFirst.reverse()));
	}
	chains.sort((a, b) => (b.updatedAt ?? -Infinity) - (a.updatedAt ?? -Infinity));
	return { chains, versionCount: byId.size, unreadable };
}

function toChain(id: string, decks: RawDeck[]): ArkhamBuildChain {
	const latest = decks[decks.length - 1];
	const versions = decks.map((d, i) => ({ sequenceIndex: i, ahdbJson: JSON.stringify(d) }));
	const investigator = investigatorFromAhdbDeck(
		latest as unknown as Parameters<typeof investigatorFromAhdbDeck>[0]
	);
	const front = deckFrontCode(investigator);
	return {
		id,
		storage: storageOf(latest.source),
		investigator,
		versions,
		name: (latest.name ?? '').trim(),
		investigatorCode: canonInvestigator(front),
		cls: investigatorClass(front),
		upgrades: versions.length - 1,
		xp: deckChainXp(parseDeckVersions({ versions })),
		createdAt: ms(decks[0].date_creation),
		updatedAt: ms(latest.date_update),
		problem: typeof latest.problem === 'string' && latest.problem ? latest.problem : null,
		tags: tagsOf(latest.tags)
	};
}

// ─── Against the Database ────────────────────────────────────────────────────

/** A campaign or standalone that already has the deck. */
export interface RecordedPlace {
	recordId: string;
	title: string;
	campaignCode: string;
	difficulty: Difficulty;
	standalone: boolean;
	draft: boolean;
	ownerCode: string | null;
	/** Who plays it there: a roster member as they are now, anyone else as the record remembers
	 *  them. */
	owner: { name: string; iconCardCode: string; isGuest: boolean } | null;
	/** Versions recorded there. */
	versions: number;
}

export type ChainStanding =
	/** Not on record: it can be added as a free deck. */
	| { kind: 'new' }
	/** In a campaign or standalone: left alone. */
	| { kind: 'recorded'; places: RecordedPlace[] }
	/** Already a free deck. `extra` versions of the file's chain are not in it; `missing` versions of
	 *  it are not in the file. It can take the file's chain only when nothing would be lost. */
	| { kind: 'free'; deck: FreeDeckRecord; extra: number; missing: number };

export interface ReviewRow {
	chain: ArkhamBuildChain;
	standing: ChainStanding;
}

function ownerOf(
	doc: DatabaseDocument,
	participants: readonly CampaignParticipant[],
	playerCode: string | null
): RecordedPlace['owner'] {
	if (!playerCode) return null;
	const p = participants.find((x) => x.playerCode === playerCode) ?? {
		playerCode,
		name: playerCode,
		iconCardCode: ''
	};
	const { name, iconCardCode, isGuest } = resolveParticipant(doc, p);
	return { name, iconCardCode, isGuest };
}

/** Whether a row can come in at all: a deck not here yet, or a detached deck the file has later
 *  versions of without losing any. */
export function canImport(standing: ChainStanding): boolean {
	return (
		standing.kind === 'new' ||
		(standing.kind === 'free' && standing.extra > 0 && standing.missing === 0)
	);
}

/** How each chain in the file stands against the Database. */
export function reviewArkhamBuildChains(
	doc: DatabaseDocument,
	chains: readonly ArkhamBuildChain[]
): ReviewRow[] {
	const recorded = new Map<string, RecordedPlace[]>();
	for (const r of allRecords(doc))
		for (const d of r.decks) {
			const place: RecordedPlace = {
				recordId: r.id,
				title: r.title,
				campaignCode: r.campaignCode,
				difficulty: r.difficulty,
				standalone: isStandaloneRecord(r),
				draft: r.draft,
				ownerCode: d.ownerCode,
				owner: ownerOf(doc, r.participants, d.ownerCode),
				versions: d.versions.length
			};
			for (const k of chainKeys(d.versions)) {
				const list = recorded.get(k) ?? [];
				if (!list.includes(place)) list.push(place);
				recorded.set(k, list);
			}
		}
	const free = new Map<string, FreeDeckRecord>();
	for (const d of doc.freeDecks) for (const k of chainKeys(d.versions)) free.set(k, d);

	return chains.map((chain) => {
		const keys = chainKeys(chain.versions);
		const places = new Set<RecordedPlace>();
		for (const k of keys) for (const p of recorded.get(k) ?? []) places.add(p);
		let standing: ChainStanding;
		if (places.size) standing = { kind: 'recorded', places: [...places] };
		else {
			const deck = [...keys].map((k) => free.get(k)).find((d) => d !== undefined);
			if (deck) {
				const theirs = chainKeys(deck.versions);
				standing = {
					kind: 'free',
					deck,
					extra: [...keys].filter((k) => !theirs.has(k)).length,
					missing: [...theirs].filter((k) => !keys.has(k)).length
				};
			} else standing = { kind: 'new' };
		}
		return { chain, standing };
	});
}

// ─── The import ──────────────────────────────────────────────────────────────

/** When the added decks count as played. */
export type ImportDate = 'updated' | 'today';

export interface ImportPlan {
	add: {
		ownerCode: string;
		investigator: DeckInvestigator;
		versions: DeckVersion[];
		date: number | null;
	}[];
	/** Free decks taking the file's longer chain. */
	update: { id: string; versions: DeckVersion[] }[];
}

/** What the rows that can come in do, but the `removed` ones: new decks go to `ownerCode`, detached
 *  decks take the file's longer chain. Decks already in a campaign or standalone come in too when
 *  in `addAnyway`, as new detached decks of `ownerCode`. */
export function planArkhamBuildImport(
	rows: readonly ReviewRow[],
	removed: ReadonlySet<string>,
	ownerCode: string,
	date: ImportDate,
	now: number,
	addAnyway: ReadonlySet<string> = new Set()
): ImportPlan {
	const plan: ImportPlan = { add: [], update: [] };
	for (const { chain, standing } of rows) {
		const anyway = standing.kind === 'recorded' && addAnyway.has(chain.id);
		if (!anyway && (removed.has(chain.id) || !canImport(standing))) continue;
		if (standing.kind === 'free')
			plan.update.push({ id: standing.deck.id, versions: chain.versions });
		else
			plan.add.push({
				ownerCode,
				investigator: chain.investigator,
				versions: chain.versions,
				date: date === 'today' ? now : chain.updatedAt
			});
	}
	return plan;
}

/** One player's deck count before and after the import. */
export interface PlayerChange {
	playerCode: string;
	before: number;
	added: number;
	updated: number;
}

/** Each player's decks (campaign, standalone and free) before the plan, and what it changes. */
export function planChanges(doc: DatabaseDocument, plan: ImportPlan): Map<string, PlayerChange> {
	const out = new Map<string, PlayerChange>();
	const at = (playerCode: string) => {
		let c = out.get(playerCode);
		if (!c) {
			c = { playerCode, before: 0, added: 0, updated: 0 };
			out.set(playerCode, c);
		}
		return c;
	};
	for (const r of allRecords(doc))
		for (const d of r.decks) if (d.ownerCode) at(d.ownerCode).before++;
	for (const d of doc.freeDecks) at(d.ownerCode).before++;
	for (const a of plan.add) at(a.ownerCode).added++;
	const freeOwner = new Map(doc.freeDecks.map((d) => [d.id, d.ownerCode]));
	for (const u of plan.update) {
		const owner = freeOwner.get(u.id);
		if (owner) at(owner).updated++;
	}
	return out;
}

/** What an applied import changed, to take it back. */
export interface FreeDeckImportResult {
	addedIds: string[];
	/** Updated free decks with the versions they had before. */
	replaced: { id: string; versions: DeckVersion[] }[];
}

// ─── The import's steps ──────────────────────────────────────────────────────

/** What the import's first steps show: the decks already in the Campaign Archive, which stay out;
 *  the detached decks the file adds nothing to; and, of the decks that can come in, the ones never
 *  upgraded, which most likely never went through a campaign. */
export interface ImportSteps {
	inArchive: ReviewRow[];
	nothingNew: ReviewRow[];
	importable: ReviewRow[];
	neverUpgraded: ReviewRow[];
}

/** A deck in the Campaign Archive can come in anyway as someone's detached deck, unless it already is
 *  theirs there: then it would count twice for them. */
export function canAddAnyway(standing: ChainStanding, ownerCode: string): boolean {
	return standing.kind === 'recorded' && !standing.places.some((p) => p.ownerCode === ownerCode);
}

/** Whose the decks already in the archive are there: each person once per deck, most decks first.
 *  `playerCode` null is a deck nobody was given. */
export interface ArchiveOwner {
	playerCode: string | null;
	name: string;
	iconCardCode: string;
	isGuest: boolean;
	decks: number;
}

export function archiveOwners(rows: readonly ReviewRow[]): ArchiveOwner[] {
	const by = new Map<string | null, ArchiveOwner>();
	for (const { standing } of rows) {
		if (standing.kind !== 'recorded') continue;
		const seen = new Set<string | null>();
		for (const p of standing.places) {
			if (seen.has(p.ownerCode)) continue;
			seen.add(p.ownerCode);
			const o = by.get(p.ownerCode) ?? {
				playerCode: p.ownerCode,
				name: p.owner?.name ?? '',
				iconCardCode: p.owner?.iconCardCode ?? '',
				isGuest: p.owner?.isGuest ?? false,
				decks: 0
			};
			o.decks++;
			by.set(p.ownerCode, o);
		}
	}
	return [...by.values()].sort((a, b) => b.decks - a.decks || a.name.localeCompare(b.name));
}

export function importSteps(rows: readonly ReviewRow[]): ImportSteps {
	const importable = rows.filter((r) => canImport(r.standing));
	return {
		inArchive: rows.filter((r) => r.standing.kind === 'recorded'),
		nothingNew: rows.filter((r) => r.standing.kind === 'free' && !canImport(r.standing)),
		importable,
		neverUpgraded: importable.filter((r) => r.chain.upgrades === 0)
	};
}

// ─── The review list ─────────────────────────────────────────────────────────

/** Where a deck that can come in already is: nowhere, or a detached deck it adds versions to. */
export type RowHere = 'new' | 'detached';
export type RowUpgraded = 'yes' | 'no';
/** Whether arkham.build finds the latest version legal. */
export type RowLegal = 'legal' | 'problem';
export type RowSort = 'updated' | 'investigator' | 'upgrades' | 'name';

/** The review list's facets. An empty facet lets every row through; a row passes a facet when it
 *  matches any of its values, and the list when it passes them all. */
export interface RowFacets {
	here: Set<RowHere>;
	upgraded: Set<RowUpgraded>;
	legal: Set<RowLegal>;
	kept: Set<ArkhamBuildStorage>;
	classes: Set<string>;
	/** Canonical investigator codes. */
	investigators: Set<string>;
}

export function emptyFacets(): RowFacets {
	return {
		here: new Set(),
		upgraded: new Set(),
		legal: new Set(),
		kept: new Set(),
		classes: new Set(),
		investigators: new Set()
	};
}

export function activeFacetCount(f: RowFacets): number {
	return Object.values(f).reduce((n, set: Set<string>) => n + set.size, 0);
}

export interface RowQuery {
	/** Matches the deck name, the investigator or a tag. */
	search: string;
	sort: RowSort;
	facets: RowFacets;
}

const byUpdated = (a: ReviewRow, b: ReviewRow) =>
	(b.chain.updatedAt ?? -Infinity) - (a.chain.updatedAt ?? -Infinity);

const ROW_SORTS: Record<RowSort, (a: ReviewRow, b: ReviewRow) => number> = {
	updated: (a, b) => byUpdated(a, b) || a.chain.name.localeCompare(b.chain.name),
	investigator: (a, b) =>
		investigatorName(a.chain.investigatorCode).localeCompare(
			investigatorName(b.chain.investigatorCode)
		) || byUpdated(a, b),
	upgrades: (a, b) => b.chain.upgrades - a.chain.upgrades || byUpdated(a, b),
	name: (a, b) => a.chain.name.localeCompare(b.chain.name) || byUpdated(a, b)
};

const passes = <T>(facet: ReadonlySet<T>, value: T) => facet.size === 0 || facet.has(value);

/** The rows a query shows, in its order. */
export function queryRows(rows: readonly ReviewRow[], q: RowQuery): ReviewRow[] {
	const needle = q.search.trim().toLowerCase();
	const f = q.facets;
	const out = rows.filter((row) => {
		const { chain, standing } = row;
		if (!passes(f.kept, chain.storage)) return false;
		if (!passes(f.upgraded, chain.upgrades > 0 ? 'yes' : 'no')) return false;
		if (!passes(f.classes, chain.cls)) return false;
		if (!passes(f.investigators, chain.investigatorCode)) return false;
		if (!passes(f.here, standing.kind === 'new' ? 'new' : 'detached')) return false;
		if (!passes(f.legal, chain.problem ? 'problem' : 'legal')) return false;
		if (
			needle &&
			![chain.name, investigatorName(chain.investigatorCode), ...chain.tags].some((s) =>
				s.toLowerCase().includes(needle)
			)
		)
			return false;
		return true;
	});
	return out.sort(ROW_SORTS[q.sort] ?? ROW_SORTS.updated);
}
