/** The deck scan behind the Player Cards and Investigators pages: one ledger entry per deck chain,
 *  per-card usage, and what each investigator's decks ran. Reads decks only, so it lives in the
 *  cards segment; campaign outcomes and dates join at assembly (deck-history.ts). */
import type { DeckTrauma } from './deck-trauma';
import { card as cardUtils, type Card, type CardCode } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import type {
	CardCount,
	CardStat,
	DeckCheck,
	DeckCustomization,
	DeckEntry,
	DeckOptions,
	DeckSource,
	DeckTotals,
	InvestigatorDecks,
	UsedOnceContext
} from '$lib/profile/profile-types';
import {
	canonCardCode,
	canonInvestigator,
	countsFor,
	deckFrontCode,
	hasParallelBack,
	hasParallelFront,
	investigatorClass,
	parallelSides
} from './card-identity';
import {
	bump,
	bumpIn,
	bumpTaboo,
	bumpUnlocked,
	tabooField,
	topCounts,
	unlockedKey,
	type TabooCounts,
	type UnlockedCounts
} from './counts';
import { hasTabooForm, heldAsLatestTaboo } from '$lib/campaign/utils/taboo';
import { emptyDeckTotals } from './deck-totals';
import { chosenCards } from './chosen-cards';
import { canSplash, deckBuilder, isSplash } from './deck-access';
import {
	customizationTicks,
	deckSizeOf,
	extraDeckOf,
	type DeckVersionSlots
} from './deck-versions';

/** The stand-in ArkhamDB lists before a random basic weakness is drawn. */
const RANDOM_BASIC_WEAKNESS = '01000';

/** The field, left out when it holds nothing. */
const filled = <K extends string, V>(key: K, value: Record<string, V> | undefined) =>
	value && Object.keys(value).length ? ({ [key]: value } as Record<K, Record<string, V>>) : {};

const isDeckCard = (c: Card): boolean => cardUtils.deckbuildingPlayerCardsFilter(c);

/** A version's cards by canonical code. */
function canonSlots(v: DeckVersionSlots): Map<CardCode, number> {
	const out = new Map<CardCode, number>();
	for (const [code, qty] of v.entries) {
		const canon = canonCardCode(code);
		out.set(canon, (out.get(canon) ?? 0) + qty);
	}
	return out;
}

/** The XP a list is worth: its card levels (doubled on exceptional cards) plus customization ticks. */
function listXp(slots: Map<CardCode, number>, version: DeckVersionSlots): number {
	let xp = customizationTicks(version);
	for (const [code, qty] of slots) {
		const c = cardByCode(code);
		if (!c || !isDeckCard(c)) continue;
		xp += (c.xp ?? 0) * (c.exceptional ? 2 : 1) * qty;
	}
	return xp;
}

/** The XP a chain had spent by each version, 0 at the first: what ArkhamDB recorded per upgrade, else
 *  the growth of the list's worth. */
function xpByVersion(versions: DeckVersionSlots[], slots: Map<CardCode, number>[]): number[] {
	const path = [0];
	for (let i = 1; i < versions.length; i++) {
		const recorded = versions[i].xpSpent;
		path.push(
			path[i - 1] +
				(recorded ??
					Math.max(0, listXp(slots[i], versions[i]) - listXp(slots[i - 1], versions[i - 1])))
		);
	}
	return path;
}

/** The XP a deck had earned by each version. ArkhamDB gives each upgrade what the version before
 *  left unspent plus what was earned since, so what was earned is the growth past that leftover. A
 *  version with no XP recorded earned what it spent. Never below what was spent by then. */
function earnedXpByVersion(versions: DeckVersionSlots[], spent: number[]): number[] {
	const first = versions[0];
	const path = [Math.max(0, (first?.xpAvailable ?? 0) + (first?.xpAdjustment ?? 0))];
	for (let i = 1; i < versions.length; i++) {
		const prev = versions[i - 1];
		const now = versions[i];
		const prevSpent = i === 1 ? (prev.xpSpent ?? 0) : spent[i - 1] - spent[i - 2];
		const gained =
			now.xpAvailable == null
				? spent[i] - spent[i - 1]
				: now.xpAvailable +
					(now.xpAdjustment ?? 0) -
					((prev.xpAvailable ?? 0) + (prev.xpAdjustment ?? 0) - prevSpent);
		path.push(Math.max(path[i - 1] + Math.max(0, gained), spent[i]));
	}
	return path;
}

/** XP spent over a chain. */
function chainXp(versions: DeckVersionSlots[], slots: Map<CardCode, number>[]): number {
	return versions.length ? (xpByVersion(versions, slots).at(-1) ?? 0) : 0;
}

/** For each card of `cards` that came in after the first version, the version it came in at; for each
 *  that went missing before the last, the first version without it. */
function cardTimings(
	slots: Map<CardCode, number>[],
	cards: CardCode[]
): { cardsIn: Record<CardCode, number>; cardsOut: Record<CardCode, number> } {
	const present = slots.map((s) => new Set([...s.keys()].flatMap(countsFor)));
	const cardsIn: Record<CardCode, number> = {};
	const cardsOut: Record<CardCode, number> = {};
	for (const code of cards) {
		const first = present.findIndex((p) => p.has(code));
		if (first < 0) continue;
		if (first > 0) cardsIn[code] = first;
		const gone = present.findIndex((p, i) => i > first && !p.has(code));
		if (gone > 0) cardsOut[code] = gone;
	}
	return { cardsIn, cardsOut };
}

/** The XP a deck chain spent over its upgrades, as the profile counts it. */
export function deckChainXp(versions: DeckVersionSlots[]): number {
	const sorted = [...versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
	return chainXp(sorted, sorted.map(canonSlots));
}

/** The XP a deck chain had earned by its latest version, as the profile counts it. */
export function deckEarnedXp(versions: DeckVersionSlots[]): number {
	const sorted = [...versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
	if (!sorted.length) return 0;
	return earnedXpByVersion(sorted, xpByVersion(sorted, sorted.map(canonSlots))).at(-1) ?? 0;
}

/** The XP its latest version's cards are worth: their levels (exceptional doubled) and customization
 *  ticks. 0 for a deck of level 0 cards only. */
export function deckListXp(versions: DeckVersionSlots[]): number {
	const latest = [...versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex).at(-1);
	return latest ? listXp(canonSlots(latest), latest) : 0;
}

/** The canonical codes of the player cards a deck's extra deck had in any version. */
function extraDeckCards(versions: DeckVersionSlots[]): CardCode[] {
	const codes = versions.flatMap((v) => extraDeckOf(v.meta)).map(canonCardCode);
	return [...new Set(codes)]
		.filter((code) => {
			const c = cardByCode(code);
			return !!c && isDeckCard(c);
		})
		.sort();
}

/** The canonical codes of the cards a deck splashed in any version. */
function splashesOf(
	investigator: DeckInput['investigator'],
	versions: DeckVersionSlots[],
	slots: Map<CardCode, number>[]
): CardCode[] {
	const out = new Set<CardCode>();
	versions.forEach((v, i) => {
		const builder = deckBuilder(investigator, v.meta);
		if (!canSplash(builder)) return;
		for (const code of [...slots[i].keys()].flatMap(countsFor)) {
			const c = cardByCode(code);
			if (c && isSplash(builder, c)) out.add(code);
		}
	});
	return [...out].sort();
}

function listTotals(slots: Map<CardCode, number>): DeckTotals {
	const t = emptyDeckTotals();
	t.withList = 1;
	for (const [code, qty] of slots) {
		const c = cardByCode(code);
		if (!c || !isDeckCard(c) || c.permanent) continue;
		t.size += qty;
	}
	return t;
}

/** The deck size a version's meta chose. */
function metaDeckSize(meta: string | undefined): number | null {
	try {
		return deckSizeOf(JSON.parse(meta ?? '{}') as Record<string, unknown>);
	} catch {
		return null;
	}
}

/** The deckbuilding choices a deck was built under; null when it has none. A record made before the
 *  deck size was read has it in its versions only. */
function deckOptions(
	inv: DeckInput['investigator'],
	versions: DeckVersionSlots[]
): DeckOptions | null {
	const deckSize = inv.deckSizeSelected ?? metaDeckSize(versions.at(-1)?.meta);
	const options: DeckOptions = {
		...(inv.factionSelected ? { class: inv.factionSelected } : {}),
		...(inv.faction1 && inv.faction2
			? { classes: [inv.faction1, inv.faction2] as [string, string] }
			: {}),
		...(inv.optionSelected ? { option: inv.optionSelected } : {}),
		...(deckSize ? { deckSize } : {})
	};
	return Object.keys(options).length ? options : null;
}

export interface DeckInput {
	id: string;
	/** The player's player code; null when no one owns it. */
	owner: string | null;
	/** Null for a detached deck. */
	campaignId: string | null;
	source: DeckSource;
	investigator: {
		investigatorCode: string;
		alternateFrontCode: string | null;
		alternateBackCode: string | null;
		factionSelected: string | null;
		faction1: string | null;
		faction2: string | null;
		optionSelected: string | null;
		deckSizeSelected: number | null;
	};
	versions: DeckVersionSlots[];
	/** How it treated the tracked cards. */
	checks?: Record<string, DeckCheck>;
	/** How it customized its customizable cards. */
	customized?: Record<CardCode, DeckCustomization>;
	/** Which classes its multi-class cards got in by. */
	access?: Record<CardCode, string[]>;
	/** What its campaign did to the investigator, when recorded. */
	trauma?: DeckTrauma;
	/** The investigators of the other decks of its play, by canonical printing. */
	teammates?: CardCode[];
}

/** Collects every deck of a subject; `result` is the deck part of the cards segment. */
export function deckCareerAccumulator() {
	const decks: DeckEntry[] = [];
	const stats = new Map<
		CardCode,
		{ decks: number; bought: number; last: UsedOnceContext | null }
	>();
	const stat = (code: CardCode) => {
		let s = stats.get(code);
		if (!s) stats.set(code, (s = { decks: 0, bought: 0, last: null }));
		return s;
	};
	/** Customizable card → every deck that ran it, by what it unlocked. */
	const unlocked: UnlockedCounts = new Map();
	/** Investigator → the same, for their decks, those on the parallel front and on the parallel back. */
	const unlockedBy = new Map<CardCode, UnlockedCounts>();
	const unlockedOnParallelFront = new Map<CardCode, UnlockedCounts>();
	const unlockedOnParallelBack = new Map<CardCode, UnlockedCounts>();
	const unlockedOf = (groups: Map<CardCode, UnlockedCounts>, investigator: CardCode) => {
		let counts = groups.get(investigator);
		if (!counts) groups.set(investigator, (counts = new Map()));
		return counts;
	};
	/** Card → every deck holding it as the latest taboo list has it; the same per investigator, and for
	 *  their decks on the parallel front and on the parallel back. */
	const tabooHeldBy: TabooCounts = new Map();
	const tabooBy = new Map<CardCode, TabooCounts>();
	const tabooOnParallelFront = new Map<CardCode, TabooCounts>();
	const tabooOnParallelBack = new Map<CardCode, TabooCounts>();
	const tabooOf = (groups: Map<CardCode, TabooCounts>, investigator: CardCode) => {
		let counts = groups.get(investigator);
		if (!counts) groups.set(investigator, (counts = new Map()));
		return counts;
	};
	/** Investigator → card → their decks that ran it. */
	const perInvestigator = new Map<CardCode, Map<CardCode, number>>();
	/** Investigator → card → their decks whose extra deck had it. */
	const inExtraDeck = new Map<CardCode, Map<CardCode, number>>();
	/** Investigator → card → their decks on the parallel front that ran it. */
	const onParallelFront = new Map<CardCode, Map<CardCode, number>>();
	/** Investigator → card → their decks on the parallel back that ran it. */
	const onParallelBack = new Map<CardCode, Map<CardCode, number>>();
	/** Investigator → card → their decks that chose it, and those that did later on. */
	const chosenBy = new Map<CardCode, Map<CardCode, number>>();
	const chosenLaterBy = new Map<CardCode, Map<CardCode, number>>();
	/** Investigator → card → their decks that splashed it. */
	const splashed = new Map<CardCode, Map<CardCode, number>>();
	const weaknessDraws = new Map<CardCode, { decks: number; by: Map<CardCode, number> }>();

	return {
		add(d: DeckInput): void {
			// The printing played: a picked non-parallel front decides the investigator.
			const raw = deckFrontCode(d.investigator);
			const investigator = canonInvestigator(raw);
			let mine = perInvestigator.get(investigator);
			if (!mine) perInvestigator.set(investigator, (mine = new Map()));

			const versions = [...d.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
			const slots = versions.map(canonSlots);
			const first = slots[0];
			const last = slots[slots.length - 1];
			const final = versions[versions.length - 1];

			const inDeck = new Set(slots.flatMap((s) => [...s.keys()]));
			const inFirst = new Set([...(first?.keys() ?? [])].flatMap(countsFor));
			const cards: CardCode[] = [];
			const weaknesses: CardCode[] = [];
			/** A customizable card it ran → what it unlocked. */
			const keys = new Map<CardCode, string>();
			/** The cards of the latest taboo list it holds as that list has them. */
			const tabooHeld = new Set<CardCode>();
			/** Each version's cards, to find the version that took a card in. */
			const present = slots.map((s) => new Set([...s.keys()].flatMap(countsFor)));

			for (const code of new Set([...inDeck].flatMap(countsFor))) {
				const c = cardByCode(code);
				if (!c || code === RANDOM_BASIC_WEAKNESS) continue;
				if (c.subtypeCode === 'basicweakness') {
					const w = weaknessDraws.get(code) ?? { decks: 0, by: new Map<CardCode, number>() };
					w.decks++;
					bump(w.by, investigator);
					weaknessDraws.set(code, w);
					weaknesses.push(code);
					continue;
				}
				// Story assets and weaknesses picked up in campaigns are not deck cards.
				if (c.encounterSet !== undefined && !c.hidden) continue;
				if (!isDeckCard(c)) continue;
				cards.push(code);
				const s = stat(code);
				s.decks++;
				s.last = { owner: d.owner, investigator: raw, campaignId: d.campaignId };
				bump(mine, code);
				const customized = d.customized?.[code];
				if (customized) {
					const key = unlockedKey(customized.options);
					keys.set(code, key);
					bumpUnlocked(unlocked, code, key);
					bumpUnlocked(unlockedOf(unlockedBy, investigator), code, key);
				}
				// The version that took the card in decides its taboo list.
				if (hasTabooForm(code)) {
					const at = present.findIndex((p) => p.has(code));
					if (heldAsLatestTaboo(code, versions[at]?.tabooId)) {
						tabooHeld.add(code);
						bumpTaboo(tabooHeldBy, code, keys.get(code));
						bumpTaboo(tabooOf(tabooBy, investigator), code, keys.get(code));
					}
				}
				if ((c.xp ?? 0) > 0 && first && !inFirst.has(code)) {
					s.bought++;
				}
			}

			const splashes = splashesOf(d.investigator, versions, slots).filter((c) => cards.includes(c));
			const parallel = parallelSides(
				d.investigator.alternateFrontCode,
				d.investigator.alternateBackCode
			);
			const chosen = chosenCards(
				investigator,
				parallel,
				versions.map((v) => v.entries.map(([code]) => code))
			);
			const extraDeck = extraDeckCards(versions);
			for (const code of extraDeck) bumpIn(inExtraDeck, investigator, code);
			for (const code of chosen.all) bumpIn(chosenBy, investigator, code);
			for (const code of chosen.later) bumpIn(chosenLaterBy, investigator, code);
			if (hasParallelFront(parallel))
				for (const code of cards) {
					bumpIn(onParallelFront, investigator, code);
					const key = keys.get(code);
					if (key !== undefined)
						bumpUnlocked(unlockedOf(unlockedOnParallelFront, investigator), code, key);
					if (tabooHeld.has(code))
						bumpTaboo(tabooOf(tabooOnParallelFront, investigator), code, key);
				}
			if (hasParallelBack(parallel))
				for (const code of cards) {
					bumpIn(onParallelBack, investigator, code);
					const key = keys.get(code);
					if (key !== undefined)
						bumpUnlocked(unlockedOf(unlockedOnParallelBack, investigator), code, key);
					if (tabooHeld.has(code)) bumpTaboo(tabooOf(tabooOnParallelBack, investigator), code, key);
				}
			for (const code of splashes) bumpIn(splashed, investigator, code);

			const options = deckOptions(d.investigator, versions);
			const timings = cardTimings(slots, cards);
			decks.push({
				id: d.id,
				owner: d.owner,
				campaignId: d.campaignId,
				source: d.source,
				investigator,
				class: investigatorClass(raw),
				...(parallel ? { parallel } : {}),
				...(options ? { options } : {}),
				name: (final?.name ?? '').trim(),
				upgrades: Math.max(0, versions.length - 1),
				xp: chainXp(versions, slots),
				...(versions.length > 1
					? { earnedXp: earnedXpByVersion(versions, xpByVersion(versions, slots)) }
					: {}),
				...filled('cardsIn', timings.cardsIn),
				...filled('cardsOut', timings.cardsOut),
				totals: last ? listTotals(last) : emptyDeckTotals(),
				cards: cards.sort(),
				...(weaknesses.length ? { weaknesses: weaknesses.sort() } : {}),
				...(splashes.length ? { splashes } : {}),
				...(extraDeck.length ? { extraDeck } : {}),
				...(chosen.all.length ? { chosenCards: chosen.all } : {}),
				...(chosen.later.length ? { chosenLater: chosen.later } : {}),
				...(d.trauma ? { trauma: d.trauma } : {}),
				...(d.teammates?.length ? { teammates: d.teammates } : {}),
				...filled('checks', d.checks),
				...filled('customized', d.customized),
				...(tabooHeld.size ? { tabooHeld: [...tabooHeld].sort() } : {}),
				...filled('access', d.access)
			});
		},

		result(): {
			decks: DeckEntry[];
			cardStats: Record<CardCode, CardStat>;
			usedOnceRaw: Record<CardCode, UsedOnceContext>;
			investigatorDecks: InvestigatorDecks[];
			weaknessDraws: (CardCount & { investigators: CardCode[] })[];
		} {
			const cardStats: Record<CardCode, CardStat> = {};
			const usedOnceRaw: Record<CardCode, UsedOnceContext> = {};
			for (const [code, s] of stats) {
				const keys = unlocked.get(code);
				cardStats[code] = {
					decks: s.decks,
					bought: s.bought,
					...(keys ? { unlocked: Object.fromEntries(keys) } : {}),
					...tabooField(tabooHeldBy, code)
				};
				if (s.decks === 1 && s.last) usedOnceRaw[code] = s.last;
			}
			return {
				decks,
				cardStats,
				usedOnceRaw,
				investigatorDecks: [...perInvestigator].map(([code, cards]) => ({
					code,
					cards: topCounts(cards, Infinity, unlockedBy.get(code), tabooBy.get(code)),
					extraDeck: topCounts(inExtraDeck.get(code) ?? new Map()),
					parallelFrontCards: topCounts(
						onParallelFront.get(code) ?? new Map(),
						Infinity,
						unlockedOnParallelFront.get(code),
						tabooOnParallelFront.get(code)
					),
					parallelBackCards: topCounts(
						onParallelBack.get(code) ?? new Map(),
						Infinity,
						unlockedOnParallelBack.get(code),
						tabooOnParallelBack.get(code)
					),
					splashes: topCounts(splashed.get(code) ?? new Map()),
					chosenCards: topCounts(chosenBy.get(code) ?? new Map()).map((x) => ({
						...x,
						later: chosenLaterBy.get(code)?.get(x.code) ?? 0
					}))
				})),
				weaknessDraws: [...weaknessDraws]
					.map(([code, w]) => ({
						code,
						decks: w.decks,
						investigators: topCounts(w.by, 3).map((x) => x.code)
					}))
					.sort((a, b) => b.decks - a.decks || a.code.localeCompare(b.code))
			};
		}
	};
}
