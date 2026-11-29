/** The per-deck scans behind the card spotlight widgets: each chain's footprint, who could take
 *  Vicious Blow and Deduction, the Charisma and Relic Hunter tables, and customizable upgrades. */
import type { CardCode } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import {
	accessorySlotCodeSet,
	allySlotCodeSet,
	charismaRelicCards,
	customizableOptionXp,
	viciousBlowDeductionEligibility
} from '$lib/campaign/utils/card-filters';
import type {
	CustomizableUsage,
	DeckTopEntry,
	EligibilityInsight
} from '$lib/profile/profile-types';
import { canonInvestigator } from './card-identity';
import { canInclude, deckBuilder } from './deck-access';
import type { DeckVersionSlots } from './deck-versions';

/** What a deck chain put in play across all its versions. */
interface ChainFootprint {
	inPlay: Set<CardCode>;
	/** The highest-`sequenceIndex` version's codes. */
	finalCodes: Set<CardCode>;
	/** Max copies of each spotlight-tracked card in any version. */
	insightSlots: Record<CardCode, number>;
	/** Most distinct core cantrips in a single version. */
	cantripMax: number;
	/** The last version's deck meta (faction selections etc.). */
	meta: string | undefined;
}

export function chainFootprint(
	versions: DeckVersionSlots[],
	insightCodes: Set<CardCode>,
	cantripGroups: CardCode[][]
): ChainFootprint {
	const fp: ChainFootprint = {
		inPlay: new Set(),
		finalCodes: new Set(),
		insightSlots: {},
		cantripMax: 0,
		meta: undefined
	};
	let finalSeq = -1;
	for (const v of versions) {
		if (v.meta) fp.meta = v.meta;
		const codes = new Set<CardCode>();
		for (const [code, qty] of v.entries) {
			fp.inPlay.add(code);
			codes.add(code);
			if (insightCodes.has(code)) fp.insightSlots[code] = Math.max(fp.insightSlots[code] ?? 0, qty);
		}
		if (v.sequenceIndex >= finalSeq) {
			finalSeq = v.sequenceIndex;
			fp.finalCodes = codes;
		}
		const cantrips = cantripGroups.filter((group) => group.some((c) => codes.has(c))).length;
		fp.cantripMax = Math.max(fp.cantripMax, cantrips);
	}
	return fp;
}

/** Up to three distinct investigators kept per bucket. */
function addCapped(set: Set<CardCode>, code: CardCode): void {
	if (set.size < 3) set.add(code);
}

/**
 * Vicious Blow & Deduction: could each deck's investigator+meta include the card, did it run any
 * printing, and did its final version drop every printing (removed rather than upgraded)?
 */
export function eligibilityAccumulator() {
	const targets = viciousBlowDeductionEligibility().map((t) => ({
		id: t.id,
		cards: t.eligibilityCodes.flatMap((code) => cardByCode(code) ?? []),
		usedCodes: t.usedCodes,
		canUse: 0,
		used: 0,
		usedInvestigators: new Set<CardCode>(),
		notUsed: 0,
		notUsedInvestigators: new Set<CardCode>(),
		removed: 0,
		removedInvestigators: new Set<CardCode>(),
		neverRemovedInvestigators: new Set<CardCode>()
	}));
	return {
		add(
			investigator: { investigatorCode: CardCode; alternateBackCode: CardCode | null },
			chain: ChainFootprint
		): void {
			const builder = deckBuilder(investigator, chain.meta);
			if (!targets.length || !builder.investigator) return;
			const inv = canonInvestigator(investigator.investigatorCode);
			for (const t of targets) {
				if (!t.cards.some((cd) => canInclude(builder, cd))) continue;
				t.canUse++;
				if (!t.usedCodes.some((code) => chain.inPlay.has(code))) {
					t.notUsed++;
					addCapped(t.notUsedInvestigators, inv);
					continue;
				}
				t.used++;
				addCapped(t.usedInvestigators, inv);
				if (t.usedCodes.some((code) => chain.finalCodes.has(code))) {
					addCapped(t.neverRemovedInvestigators, inv);
				} else {
					t.removed++;
					addCapped(t.removedInvestigators, inv);
				}
			}
		},
		result(): Record<string, EligibilityInsight> {
			const out: Record<string, EligibilityInsight> = {};
			for (const t of targets) {
				out[t.id] = {
					canUse: t.canUse,
					used: t.used,
					usedInvestigators: [...t.usedInvestigators],
					notUsed: t.notUsed,
					notUsedInvestigators: [...t.notUsedInvestigators],
					removed: t.removed,
					removedInvestigators: [...t.removedInvestigators],
					neverRemovedInvestigators: [...t.neverRemovedInvestigators]
				};
			}
			return out;
		}
	};
}

/** Charisma → allies and Relic Hunter → accessories: each deck's best-slotted version. */
export function spotlightAccumulator() {
	const sets = charismaRelicCards();
	const categories = [
		{
			trigger: sets.find((s) => s.name === 'Charisma')?.codes ?? [],
			slot: allySlotCodeSet(),
			top: [] as DeckTopEntry[]
		},
		{
			trigger: sets.find((s) => s.name === 'Relic Hunter')?.codes ?? [],
			slot: accessorySlotCodeSet(),
			top: [] as DeckTopEntry[]
		}
	];
	return {
		add(investigatorCode: CardCode, versions: DeckVersionSlots[]): void {
			for (const cat of categories) {
				let best: { total: number; count: number; cards: Record<CardCode, number> } | null = null;
				for (const v of versions) {
					const qty: Record<CardCode, number> = {};
					for (const [code, n] of v.entries) qty[code] = (qty[code] ?? 0) + n;
					const count = Math.max(0, ...cat.trigger.map((c) => qty[c] ?? 0));
					if (count < 1) continue;
					let total = 0;
					const cards: Record<CardCode, number> = {};
					for (const [code, n] of Object.entries(qty)) {
						if (!cat.slot.has(code)) continue;
						cards[code] = n;
						total += n;
					}
					if (!best || total > best.total) best = { total, count, cards };
				}
				if (best) {
					cat.top.push({
						inv: investigatorCode,
						count: best.count,
						total: best.total,
						cards: Object.entries(best.cards).map(([code, qty]) => ({ code, qty }))
					});
				}
			}
		},
		/** The three decks with the most allies, then the most Charisma. */
		charismaTopDecks: () => topDecks(categories[0].top),
		/** The three decks with the most accessories, then the most Relic Hunter. */
		relicTopDecks: () => topDecks(categories[1].top)
	};
}

const TOP_DECKS = 3;
function topDecks(decks: DeckTopEntry[]): DeckTopEntry[] {
	return [...decks].sort((a, b) => b.total - a.total || b.count - a.count).slice(0, TOP_DECKS);
}

/**
 * Customizable cards: each deck's max-ticked state per card (level 0 when included but never
 * customized), and per option its activation count plus the three most recent investigators.
 */
export function customizableAccumulator() {
	const optionXp = customizableOptionXp();
	const usage: CustomizableUsage = {};
	/** `${code}#${optionIndex}` → each activation's investigator and campaign date. */
	const events = new Map<string, { inv: CardCode; date: number }[]>();
	return {
		add(
			investigatorCode: CardCode,
			versions: DeckVersionSlots[],
			inPlay: Set<CardCode>,
			date: number
		): void {
			const maxTicked = new Map<CardCode, { total: number; opts: Record<number, number> }>();
			for (const v of versions) {
				for (const [code, opts] of Object.entries(v.customizations)) {
					if (!optionXp[code]) continue;
					const total = Object.values(opts).reduce((n, x) => n + x, 0);
					const prev = maxTicked.get(code);
					if (!prev || total > prev.total) maxTicked.set(code, { total, opts });
				}
			}
			for (const code of inPlay) {
				const xp = optionXp[code];
				if (!xp) continue;
				const u = (usage[code] ??= { levels: {}, options: {} });
				const ticked = maxTicked.get(code);
				const level = ticked ? Math.ceil(ticked.total / 2) : 0;
				u.levels[level] = (u.levels[level] ?? 0) + 1;
				for (const [idx, checked] of Object.entries(ticked?.opts ?? {})) {
					if (checked < (xp[Number(idx)] ?? Infinity)) continue;
					const key = `${code}#${idx}`;
					const list = events.get(key) ?? [];
					list.push({ inv: investigatorCode, date });
					events.set(key, list);
				}
			}
		},
		result(): CustomizableUsage {
			for (const [key, list] of events) {
				const hash = key.indexOf('#');
				const u = usage[key.slice(0, hash)];
				if (!u) continue;
				list.sort((a, b) => b.date - a.date);
				const recent = [...new Set(list.map((e) => e.inv))].slice(0, 3);
				u.options[key.slice(hash + 1)] = { count: list.length, recent };
			}
			return usage;
		}
	};
}
