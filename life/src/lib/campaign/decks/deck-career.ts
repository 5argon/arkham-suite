/** The deck scan behind the Player Cards and Investigators pages: one ledger entry per deck chain,
 *  per-card usage, and what each investigator's decks ran. Reads decks only, so it lives in the
 *  cards segment; campaign outcomes and dates join at assembly (deck-history.ts). */
import { card as cardUtils, type Card, type CardCode } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import type {
	CardCount,
	CardStat,
	DeckEntry,
	DeckOptions,
	DeckTotals,
	InvestigatorDecks,
	SpecialtyTally,
	UsedOnceContext
} from '$lib/profile/profile-types';
import { archetypesOf, type ArchetypeSlot } from './archetypes';
import {
	CARD_TYPES,
	canonCardCode,
	canonInvestigator,
	deckFrontCode,
	canonPlayerCards,
	cardClasses,
	investigatorClass,
	parallelSides,
	playerCardType
} from './card-identity';
import { cardRoleIndices } from './card-roles';
import { bump, topCounts } from './counts';
import { canInclude, deckBuilder, isSplash } from './deck-access';
import { emptyDeckTotals } from './deck-totals';
import { customizationTicks, type DeckVersionSlots } from './deck-versions';
import { specialtiesOf, specialtyKey, type Specialty } from './specialties';

/** The stand-in ArkhamDB lists before a random basic weakness is drawn. */
const RANDOM_BASIC_WEAKNESS = '01000';

const INVESTIGATOR_CARDS = 12;
const INVESTIGATOR_BOUGHT = 8;
const INVESTIGATOR_PARTNERS = 6;
const SPECIALTY_CARDS = 10;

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

/** XP spent over a chain: what ArkhamDB recorded per upgrade, else the growth of the list's worth. */
function chainXp(versions: DeckVersionSlots[], slots: Map<CardCode, number>[]): number {
	let xp = 0;
	for (let i = 1; i < versions.length; i++) {
		const recorded = versions[i].xpSpent;
		xp +=
			recorded ??
			Math.max(0, listXp(slots[i], versions[i]) - listXp(slots[i - 1], versions[i - 1]));
	}
	return xp;
}

function listTotals(slots: Map<CardCode, number>): DeckTotals {
	const t = emptyDeckTotals();
	t.lists = 1;
	for (const [code, qty] of slots) {
		const c = cardByCode(code);
		if (!c || !isDeckCard(c) || c.permanent) continue;
		t.size += qty;
		for (const role of cardRoleIndices(code)) t.roles[role] += qty;
		const type = playerCardType(c);
		if (type) t.types[CARD_TYPES.indexOf(type)] += qty;
		if (typeof c.cost === 'number') {
			t.costs[Math.min(c.cost, 5)] += qty;
			t.costed += qty;
			t.costSum += c.cost * qty;
		}
		t.levels[Math.min(c.xp ?? 0, 5)] += qty;
		t.icons[0] += (c.skillWillpower ?? 0) * qty;
		t.icons[1] += (c.skillIntellect ?? 0) * qty;
		t.icons[2] += (c.skillCombat ?? 0) * qty;
		t.icons[3] += (c.skillAgility ?? 0) * qty;
		t.icons[4] += (c.skillWild ?? 0) * qty;
	}
	return t;
}

/** A list's player cards as the archetype rules read them; permanents are not part of the deck's
 *  shape. */
function archetypeSlots(slots: Map<CardCode, number>): ArchetypeSlot[] {
	return [...slots].flatMap(([code, qty]) => {
		const c = cardByCode(code);
		const type = c && playerCardType(c);
		return c && type && isDeckCard(c) && !c.permanent ? [{ code, qty, type }] : [];
	});
}

/** The deckbuilding choices a deck's investigator was built under; null when it has none. */
function deckOptions(inv: DeckInput['investigator']): DeckOptions | null {
	const options: DeckOptions = {
		...(inv.factionSelected ? { faction: inv.factionSelected } : {}),
		...(inv.faction1 && inv.faction2
			? { factions: [inv.faction1, inv.faction2] as [string, string] }
			: {}),
		...(inv.optionSelected ? { option: inv.optionSelected } : {}),
		...(inv.deckSizeSelected ? { deckSize: inv.deckSizeSelected } : {})
	};
	return Object.keys(options).length ? options : null;
}

export interface DeckInput {
	id: string;
	campaignId: string;
	standalone: boolean;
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
	/** The other decks' investigators in the same campaign. */
	tableInvestigators: CardCode[];
}

/** What an investigator with a given deck meta can build with. */
interface DeckAccess {
	/** The canonical player cards it can include. */
	eligible: CardCode[];
	/** Those that fit only a limited slice of its options. */
	splash: Set<CardCode>;
}

/** The cards outside an investigator's own classes that a limited option lets in. */
const SPLASH: Specialty = { id: 'splash', match: () => true };

/** Collects every deck of a subject; `result` is the deck part of the cards segment. */
export function deckCareerAccumulator() {
	const decks: DeckEntry[] = [];
	const stats = new Map<
		CardCode,
		{ decks: number; bought: number; cut: number; eligible: number; last: UsedOnceContext | null }
	>();
	const stat = (code: CardCode) => {
		let s = stats.get(code);
		if (!s) stats.set(code, (s = { decks: 0, bought: 0, cut: 0, eligible: 0, last: null }));
		return s;
	};
	const perInvestigator = new Map<
		CardCode,
		{
			cards: Map<CardCode, number>;
			bought: Map<CardCode, number>;
			weaknesses: Map<CardCode, number>;
			partners: Map<CardCode, number>;
			classCards: Record<string, number>;
			specialties: Map<string, { spec: Specialty; decks: number; cards: Map<CardCode, number> }>;
		}
	>();
	/** Campaign → every investigator at a table with one of the subject's decks. */
	const campaignPartners = new Map<string, Set<CardCode>>();
	const weaknessDraws = new Map<CardCode, { decks: number; by: Map<CardCode, number> }>();
	const campaignCards = new Map<CardCode, number>();
	const exiled = new Map<CardCode, number>();
	/** Investigator + meta → what its deckbuilding allows. */
	const accessCache = new Map<string, DeckAccess>();

	function deckAccess(inv: DeckInput['investigator'], meta: string | undefined): DeckAccess {
		const key = `${inv.alternateBackCode || inv.investigatorCode}|${meta ?? ''}`;
		let access = accessCache.get(key);
		if (!access) {
			const builder = deckBuilder(inv, meta);
			const eligible = canonPlayerCards().filter((c) => canInclude(builder, c));
			access = {
				eligible: eligible.map((c) => c.code),
				splash: new Set(eligible.filter((c) => isSplash(builder, c)).map((c) => c.code))
			};
			accessCache.set(key, access);
		}
		return access;
	}

	return {
		add(d: DeckInput): void {
			// The printing played: a picked non-parallel front decides the investigator.
			const raw = deckFrontCode(d.investigator);
			const investigator = canonInvestigator(raw);
			const mine =
				perInvestigator.get(investigator) ??
				perInvestigator
					.set(investigator, {
						cards: new Map(),
						bought: new Map(),
						weaknesses: new Map(),
						partners: new Map(),
						classCards: {},
						specialties: new Map()
					})
					.get(investigator)!;
			const table = new Set(d.tableInvestigators.map(canonInvestigator));
			const seenInCampaign = campaignPartners.get(d.campaignId) ?? new Set<CardCode>();
			campaignPartners.set(d.campaignId, seenInCampaign);
			for (const other of table) {
				bump(mine.partners, other);
				seenInCampaign.add(other);
			}

			const versions = [...d.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
			const slots = versions.map(canonSlots);
			const first = slots[0];
			const last = slots[slots.length - 1];
			const final = versions[versions.length - 1];

			const everSeen = new Set<CardCode>();
			for (const s of slots) for (const code of s.keys()) everSeen.add(code);

			/** Name → highest level in the final list, to tell an upgrade from a cut. */
			const finalLevel = new Map<string, number>();
			for (const code of last?.keys() ?? []) {
				const c = cardByCode(code);
				if (c) finalLevel.set(c.name, Math.max(finalLevel.get(c.name) ?? 0, c.xp ?? 0));
			}

			for (const code of everSeen) {
				const c = cardByCode(code);
				if (!c || code === RANDOM_BASIC_WEAKNESS) continue;
				if (c.subtypeCode === 'basicweakness') {
					const w = weaknessDraws.get(code) ?? { decks: 0, by: new Map<CardCode, number>() };
					w.decks++;
					bump(w.by, investigator);
					weaknessDraws.set(code, w);
					bump(mine.weaknesses, code);
					continue;
				}
				if (c.encounterSet !== undefined && !c.hidden) {
					bump(campaignCards, code);
					continue;
				}
				if (!isDeckCard(c)) continue;
				const s = stat(code);
				s.decks++;
				s.last = { investigator: raw, campaignId: d.campaignId };
				bump(mine.cards, code);
				for (const cls of cardClasses(c)) mine.classCards[cls] = (mine.classCards[cls] ?? 0) + 1;
				if ((c.xp ?? 0) > 0 && first && !first.has(code)) {
					s.bought++;
					bump(mine.bought, code);
				}
				if (
					first?.has(code) &&
					last &&
					!last.has(code) &&
					(finalLevel.get(c.name) ?? -1) <= (c.xp ?? 0)
				)
					s.cut++;
			}
			for (const v of versions) for (const code of v.exiled) bump(exiled, canonCardCode(code));
			const access = final ? deckAccess(d.investigator, final.meta) : null;
			for (const code of access?.eligible ?? []) stat(code).eligible++;

			const specialties = [
				...specialtiesOf(investigator),
				...(access?.splash.size ? [SPLASH] : [])
			];
			for (const spec of specialties) {
				const matches = (code: CardCode): boolean => {
					const c = cardByCode(code);
					if (!c || c.weakness) return false;
					if (spec === SPLASH) return isDeckCard(c) && !!access?.splash.has(code);
					return (spec.signature || isDeckCard(c)) && spec.match(c);
				};
				// The deck's choice at creation is the first version with such a card.
				const pool = spec.first
					? (slots.map((s) => [...s.keys()].filter(matches)).find((codes) => codes.length) ?? [])
					: [...everSeen].filter(matches);
				if (!pool.length) continue;
				const key = specialtyKey(spec);
				const tally =
					mine.specialties.get(key) ??
					mine.specialties.set(key, { spec, decks: 0, cards: new Map() }).get(key)!;
				tally.decks++;
				for (const code of pool) bump(tally.cards, code);
			}

			const parallel = parallelSides(
				d.investigator.alternateFrontCode,
				d.investigator.alternateBackCode
			);
			const options = deckOptions(d.investigator);
			decks.push({
				id: d.id,
				campaignId: d.campaignId,
				...(d.standalone ? { standalone: true as const } : {}),
				investigator,
				cls: investigatorClass(raw),
				...(parallel ? { parallel } : {}),
				...(options ? { options } : {}),
				name: (final?.name ?? '').trim(),
				upgrades: Math.max(0, versions.length - 1),
				xp: chainXp(versions, slots),
				totals: last ? listTotals(last) : emptyDeckTotals(),
				archetypes: last ? archetypesOf(archetypeSlots(last)) : []
			});
		},

		result(): {
			decks: DeckEntry[];
			cardStats: Record<CardCode, CardStat>;
			usedOnceRaw: Record<CardCode, UsedOnceContext>;
			investigatorDecks: InvestigatorDecks[];
			partners: CardCount[];
			weaknessDraws: (CardCount & { investigators: CardCode[] })[];
			campaignCards: CardCount[];
			exiled: { code: CardCode; copies: number }[];
		} {
			const cardStats: Record<CardCode, CardStat> = {};
			const usedOnceRaw: Record<CardCode, UsedOnceContext> = {};
			for (const [code, s] of stats) {
				// A card no deck ran has no row: its eligibility alone says nothing.
				if (!s.decks) continue;
				cardStats[code] = {
					decks: s.decks,
					bought: s.bought,
					cut: s.cut,
					// A deck that ran the card could include it, whatever its final options say.
					eligible: Math.max(s.eligible, s.decks)
				};
				if (s.decks === 1 && s.last) usedOnceRaw[code] = s.last;
			}
			const partnerCampaigns = new Map<CardCode, number>();
			for (const seen of campaignPartners.values())
				for (const code of seen) bump(partnerCampaigns, code);
			return {
				decks,
				cardStats,
				usedOnceRaw,
				investigatorDecks: [...perInvestigator].map(([code, m]) => ({
					code,
					cards: topCounts(m.cards, INVESTIGATOR_CARDS),
					bought: topCounts(m.bought, INVESTIGATOR_BOUGHT),
					weaknesses: topCounts(m.weaknesses),
					partners: topCounts(m.partners, INVESTIGATOR_PARTNERS),
					classCards: m.classCards,
					specialties: [...m.specialties.values()].map((t): SpecialtyTally => ({
						id: t.spec.id,
						...(t.spec.cls ? { cls: t.spec.cls } : {}),
						decks: t.decks,
						cards: topCounts(t.cards, SPECIALTY_CARDS)
					}))
				})),
				partners: topCounts(partnerCampaigns),
				weaknessDraws: [...weaknessDraws]
					.map(([code, w]) => ({
						code,
						decks: w.decks,
						investigators: topCounts(w.by, 3).map((x) => x.code)
					}))
					.sort((a, b) => b.decks - a.decks || a.code.localeCompare(b.code)),
				campaignCards: topCounts(campaignCards),
				exiled: [...exiled]
					.map(([code, copies]) => ({ code, copies }))
					.sort((a, b) => b.copies - a.copies || a.code.localeCompare(b.code))
			};
		}
	};
}
