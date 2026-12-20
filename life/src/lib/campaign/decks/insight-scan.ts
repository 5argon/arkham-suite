/** The per-deck scans behind the card spotlight widgets: each chain's footprint, who could take
 *  Vicious Blow and Deduction, the Charisma and Relic Hunter tables, customizable upgrades, and the
 *  classes multi-class cards got in by. */
import type { CardCode } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import {
	accessorySlotCodeSet,
	allySlotCodeSet,
	charismaRelicCards,
	customizableOptionXp,
	eligibilityTargets,
	isMultiClass,
	meetsSkillMin
} from '$lib/campaign/utils/card-filters';
import type {
	CustomizableUsage,
	DeckCheck,
	DeckCustomization,
	DeckTopEntry,
	EligibilityInsight,
	MultiClassAccess
} from '$lib/profile/profile-types';
import { canonCardCode, canonInvestigator, deckFrontCode } from './card-identity';
import { canInclude, classAccess, deckBuilder } from './deck-access';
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
 * The tracked Level 0 cards (`eligibilityTargets`): could each deck's investigator+meta include the
 * card (and has the willpower some of them ask for), did it run any printing, and did its final
 * version drop it (removed rather than upgraded)?
 */
export function eligibilityAccumulator() {
	const targets = eligibilityTargets().map((t) => ({
		id: t.id,
		minWillpower: t.minWillpower ?? 0,
		notUsingMin: t.notUsingMin,
		cards: t.eligibilityCodes.flatMap((code) => cardByCode(code) ?? []),
		usedCodes: t.usedCodes,
		keptCodes: t.keptCodes,
		canUse: 0,
		used: 0,
		usedInvestigators: new Set<CardCode>(),
		notUsed: 0,
		notUsedOf: 0,
		notUsedInvestigators: new Set<CardCode>(),
		removed: 0,
		removedInvestigators: new Set<CardCode>(),
		neverRemovedInvestigators: new Set<CardCode>()
	}));
	return {
		add(
			investigator: {
				investigatorCode: CardCode;
				alternateFrontCode?: CardCode | null;
				alternateBackCode: CardCode | null;
			},
			chain: ChainFootprint
		): Record<string, DeckCheck> {
			const checks: Record<string, DeckCheck> = {};
			const builder = deckBuilder(investigator, chain.meta);
			if (!targets.length || !builder.investigator) return checks;
			const front = deckFrontCode(investigator);
			const inv = canonInvestigator(front);
			const frontCard = cardByCode(front);
			const willpower = frontCard?.skillWillpower ?? 0;
			for (const t of targets) {
				if (willpower < t.minWillpower) continue;
				if (!t.cards.some((cd) => canInclude(builder, cd))) continue;
				t.canUse++;
				const strong = meetsSkillMin(frontCard, t.notUsingMin);
				if (strong) t.notUsedOf++;
				if (!t.usedCodes.some((code) => chain.inPlay.has(code))) {
					if (strong) {
						t.notUsed++;
						checks[t.id] = 'notUsed';
						addCapped(t.notUsedInvestigators, inv);
					}
					continue;
				}
				t.used++;
				addCapped(t.usedInvestigators, inv);
				if (t.keptCodes.some((code) => chain.finalCodes.has(code))) {
					checks[t.id] = 'kept';
					addCapped(t.neverRemovedInvestigators, inv);
				} else {
					t.removed++;
					checks[t.id] = 'removed';
					addCapped(t.removedInvestigators, inv);
				}
			}
			return checks;
		},
		result(): Record<string, EligibilityInsight> {
			const out: Record<string, EligibilityInsight> = {};
			for (const t of targets) {
				out[t.id] = {
					canUse: t.canUse,
					used: t.used,
					usedInvestigators: [...t.usedInvestigators],
					notUsed: t.notUsed,
					notUsedOf: t.notUsedOf,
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
						investigator: investigatorCode,
						count: best.count,
						total: best.total,
						cards: Object.entries(best.cards).map(([code, copies]) => ({ code, copies }))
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

/** A customizable card across decks as the scan leaves it. An option's unlocks still name their
 *  play (the campaign, or a free deck itself): the date that orders them joins at assembly. */
export interface CustomizableScan {
	/** Level → decks that reached it. */
	levels: Record<string, number>;
	/** Option index → every deck that unlocked it, in scan order. */
	options: Record<string, { inv: CardCode; playId: string }[]>;
}

/**
 * Customizable cards: each deck's max-ticked state per card (level 0 when included but never
 * customized), and per option the decks that unlocked it.
 */
export function customizableAccumulator() {
	const optionXp = customizableOptionXp();
	const usage: Record<CardCode, CustomizableScan> = {};
	return {
		add(
			investigatorCode: CardCode,
			versions: DeckVersionSlots[],
			inPlay: Set<CardCode>,
			playId: string
		): Record<CardCode, DeckCustomization> {
			const customized: Record<CardCode, DeckCustomization> = {};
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
				const options: number[] = [];
				for (const [idx, checked] of Object.entries(ticked?.opts ?? {})) {
					if (checked < (xp[Number(idx)] ?? Infinity)) continue;
					(u.options[idx] ??= []).push({ inv: investigatorCode, playId });
					options.push(Number(idx));
				}
				customized[code] = { level, options };
			}
			return customized;
		},
		result: (): Record<CardCode, CustomizableScan> => usage
	};
}

/** Each option's unlock count and its three most recent investigators, by the dates of the plays
 *  the decks were in; an undated play counts as the oldest. */
export function customizableUsage(
	scan: Record<CardCode, CustomizableScan>,
	playDates: Record<string, number | null>
): CustomizableUsage {
	const out: CustomizableUsage = {};
	for (const [code, card] of Object.entries(scan)) {
		const options: CustomizableUsage[CardCode]['options'] = {};
		for (const [idx, unlocks] of Object.entries(card.options)) {
			const newestFirst = [...unlocks].sort(
				(a, b) => (playDates[b.playId] ?? 0) - (playDates[a.playId] ?? 0)
			);
			options[idx] = {
				count: unlocks.length,
				recent: [...new Set(newestFirst.map((e) => e.inv))].slice(0, 3)
			};
		}
		out[code] = { levels: card.levels, options };
	}
	return out;
}

/** Which class each multi-class card got into each deck by (`classAccess`). A deck counts under every
 *  class that lets the card in, and under none for a card that got in another way. */
export function multiClassAccessAccumulator() {
	const access: MultiClassAccess = {};
	return {
		add(
			investigator: { investigatorCode: CardCode; alternateBackCode: CardCode | null },
			chain: ChainFootprint
		): Record<CardCode, string[]> {
			const builder = deckBuilder(investigator, chain.meta);
			const byCard: Record<CardCode, string[]> = {};
			for (const code of new Set([...chain.inPlay].map(canonCardCode))) {
				const card = cardByCode(code);
				if (!card || !isMultiClass(card)) continue;
				const classes = classAccess(builder, card);
				if (!classes.length) continue;
				byCard[code] = classes;
				const counts = (access[code] ??= {});
				for (const cls of classes) counts[cls] = (counts[cls] ?? 0) + 1;
			}
			return byCard;
		},
		result: (): MultiClassAccess => access
	};
}
