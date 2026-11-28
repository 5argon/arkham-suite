/** The deck scan behind the Player Cards and Investigators pages: one ledger entry per deck chain,
 *  per-card usage, and what each investigator's decks ran. Reads decks only, so it lives in the
 *  cards segment; campaign outcomes and dates join at assembly (deck-history.ts). */
import {
	card as cardUtils,
	CardType,
	decodeMeta,
	type Card,
	type CardCode,
	type DecodedMeta
} from '@5argon/arkham-kohaku';
import { cardByCode, createCardResolver, getAllCards } from '$lib/card-data';
import type {
	CardCount,
	CardStat,
	DeckEntry,
	DeckTotals,
	InvestigatorDecks,
	SpecialtyTally
} from '$lib/profile/profile-types';
import { archetypesOf, type ArchetypeSlot } from './archetypes';
import {
	canonCardCode,
	canonInvestigator,
	investigatorClass,
	parallelSides
} from './card-identity';
import { CARD_ROLES, cardRoleIndices } from './card-roles';
import type { DeckVersionSlots } from './deck-versions';
import { specialtiesOf, specialtyKey, type Specialty } from './specialties';

/** The stand-in ArkhamDB lists before a random basic weakness is drawn. */
const RANDOM_BASIC_WEAKNESS = '01000';

const INVESTIGATOR_CARDS = 12;
const INVESTIGATOR_BOUGHT = 8;
const INVESTIGATOR_PARTNERS = 6;
const SPECIALTY_CARDS = 10;

export function emptyDeckTotals(): DeckTotals {
	return {
		lists: 0,
		size: 0,
		roles: CARD_ROLES.map(() => 0),
		types: [0, 0, 0],
		costs: [0, 0, 0, 0, 0, 0],
		levels: [0, 0, 0, 0, 0, 0],
		icons: [0, 0, 0, 0, 0]
	};
}

/** Adds `b` into `a`. */
export function addDeckTotals(a: DeckTotals, b: DeckTotals): DeckTotals {
	a.lists += b.lists;
	a.size += b.size;
	b.roles.forEach((n, i) => (a.roles[i] = (a.roles[i] ?? 0) + n));
	b.types.forEach((n, i) => (a.types[i] += n));
	b.costs.forEach((n, i) => (a.costs[i] = (a.costs[i] ?? 0) + n));
	b.levels.forEach((n, i) => (a.levels[i] = (a.levels[i] ?? 0) + n));
	b.icons.forEach((n, i) => (a.icons[i] += n));
	return a;
}

export function sumDeckTotals(list: DeckTotals[]): DeckTotals {
	return list.reduce(addDeckTotals, emptyDeckTotals());
}

let _pool: Card[] | null = null;
/** Every player card a deck can be built from, one per canonical printing. */
export function canonPlayerCards(): Card[] {
	return (_pool ??= getAllCards().filter(
		(c) => cardUtils.deckbuildingPlayerCardsFilter(c) && canonCardCode(c.code) === c.code
	));
}

const isDeckCard = (c: Card): boolean => cardUtils.deckbuildingPlayerCardsFilter(c);

/** A card's classes, `neutral` for a classless one. */
export function cardClasses(c: Card): string[] {
	const slots = c.cardClass;
	const classes = [slots?.class1, slots?.class2, slots?.class3].flatMap((x) =>
		x ? [String(x)] : []
	);
	return classes.length ? classes : ['neutral'];
}
const TYPE_INDEX: Partial<Record<CardType, 0 | 1 | 2>> = {
	[CardType.Asset]: 0,
	[CardType.Event]: 1,
	[CardType.Skill]: 2
};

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
function listXp(slots: Map<CardCode, number>, meta: string | undefined): number {
	let xp = 0;
	for (const [code, qty] of slots) {
		const c = cardByCode(code);
		if (!c || !isDeckCard(c)) continue;
		xp += (c.xp ?? 0) * (c.exceptional ? 2 : 1) * qty;
	}
	if (meta) {
		try {
			for (const [key, value] of Object.entries(JSON.parse(meta) as Record<string, unknown>)) {
				if (!key.startsWith('cus_') || typeof value !== 'string') continue;
				for (const seg of value.split(',')) {
					const checked = parseInt(seg.split('|')[1] ?? '', 10);
					if (Number.isFinite(checked)) xp += checked;
				}
			}
		} catch {
			// An unreadable meta adds nothing.
		}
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
			Math.max(0, listXp(slots[i], versions[i].meta) - listXp(slots[i - 1], versions[i - 1].meta));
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
		const type = TYPE_INDEX[c.cardType];
		if (type !== undefined) t.types[type] += qty;
		if (typeof c.cost === 'number') t.costs[Math.min(c.cost, 5)] += qty;
		t.levels[Math.min(c.xp ?? 0, 5)] += qty;
		t.icons[0] += (c.skillWillpower ?? 0) * qty;
		t.icons[1] += (c.skillIntellect ?? 0) * qty;
		t.icons[2] += (c.skillCombat ?? 0) * qty;
		t.icons[3] += (c.skillAgility ?? 0) * qty;
		t.icons[4] += (c.skillWild ?? 0) * qty;
	}
	return t;
}

const ARCHETYPE_TYPE: Partial<Record<CardType, ArchetypeSlot['type']>> = {
	[CardType.Asset]: 'asset',
	[CardType.Event]: 'event',
	[CardType.Skill]: 'skill'
};

/** A list's player cards as the archetype rules read them; permanents are not part of the deck's
 *  shape. */
function archetypeSlots(slots: Map<CardCode, number>): ArchetypeSlot[] {
	return [...slots].flatMap(([code, qty]) => {
		const c = cardByCode(code);
		const type = c && ARCHETYPE_TYPE[c.cardType];
		return c && type && isDeckCard(c) && !c.permanent ? [{ code, qty, type }] : [];
	});
}

/** Investigator version label (class choice, option, deck size). */
function optionSignature(inv: DeckInput['investigator']): string {
	const parts: string[] = [];
	if (inv.factionSelected) parts.push(inv.factionSelected);
	if (inv.faction1 && inv.faction2) parts.push(`${inv.faction1}/${inv.faction2}`);
	if (inv.optionSelected) parts.push(inv.optionSelected);
	if (inv.deckSizeSelected) parts.push(`${inv.deckSizeSelected} cards`);
	return parts.join(' · ');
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

const bump = <K>(map: Map<K, number>, key: K, by = 1) => map.set(key, (map.get(key) ?? 0) + by);

/** What an investigator with a given deck meta can build with. */
interface DeckAccess {
	/** The canonical player cards it can include. */
	eligible: CardCode[];
	/** Those that fit only a limited slice of its options (the five off-class cards of a Dunwich
	 *  investigator, a secondary class's ten). */
	splash: Set<CardCode>;
}

/** A card the investigator can take only through a limited option: the first option it passes is
 *  one with a limit. */
function isSplash(investigator: Card, meta: DecodedMeta, card: Card): boolean {
	for (const option of investigator.deckOptions ?? []) {
		const result = cardUtils.doesCardQualifiedDeckOption(investigator, card, option, meta);
		if (result === 'pass') return option.limit !== undefined;
		if (result === 'fail') return false;
	}
	return false;
}

/** The cards outside an investigator's own classes that a limited option lets in. */
const SPLASH: Specialty = { id: 'splash', match: () => true };

function topCounts(map: Map<CardCode, number>, cap = Infinity): CardCount[] {
	return [...map]
		.map(([code, decks]) => ({ code, decks }))
		.sort((a, b) => b.decks - a.decks || a.code.localeCompare(b.code))
		.slice(0, cap);
}

/** Collects every deck of a subject; `result` is the deck part of the cards segment. */
export function deckCareerAccumulator() {
	const resolver = createCardResolver();
	const decks: DeckEntry[] = [];
	const stats = new Map<
		CardCode,
		{ decks: number; bought: number; cut: number; eligible: number; by: Map<CardCode, number> }
	>();
	const stat = (code: CardCode) => {
		let s = stats.get(code);
		if (!s) stats.set(code, (s = { decks: 0, bought: 0, cut: 0, eligible: 0, by: new Map() }));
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
	const weaknessDraws = new Map<CardCode, { decks: number; by: Map<CardCode, number> }>();
	const campaignCards = new Map<CardCode, number>();
	const exiled = new Map<CardCode, number>();
	/** Investigator + meta → what its deckbuilding allows. */
	const accessCache = new Map<string, DeckAccess>();

	function deckAccess(inv: DeckInput['investigator'], meta: string | undefined): DeckAccess {
		// The back side carries the deckbuilding options.
		const code = inv.alternateBackCode || inv.investigatorCode;
		const key = `${code}|${meta ?? ''}`;
		let access = accessCache.get(key);
		if (!access) {
			const card = cardByCode(code) ?? cardByCode(inv.investigatorCode);
			let decoded: DecodedMeta = {};
			try {
				if (meta) decoded = decodeMeta(meta, resolver);
			} catch {
				decoded = {};
			}
			const eligible = card
				? canonPlayerCards().filter((c) => cardUtils.canUse(card, decoded, c))
				: [];
			access = {
				eligible: eligible.map((c) => c.code),
				splash: new Set(
					card ? eligible.filter((c) => isSplash(card, decoded, c)).map((c) => c.code) : []
				)
			};
			accessCache.set(key, access);
		}
		return access;
	}

	return {
		add(d: DeckInput): void {
			const raw = d.investigator.investigatorCode;
			const played = d.investigator.alternateFrontCode || raw;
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
			for (const other of new Set(d.tableInvestigators.map(canonInvestigator)))
				bump(mine.partners, other);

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
				bump(s.by, investigator);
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
			const options = optionSignature(d.investigator);
			decks.push({
				id: d.id,
				campaignId: d.campaignId,
				...(d.standalone ? { standalone: true as const } : {}),
				investigator,
				...(played !== investigator && !parallel ? { printing: played } : {}),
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
			investigatorDecks: InvestigatorDecks[];
			weaknessDraws: (CardCount & { investigators: CardCode[] })[];
			campaignCards: CardCount[];
			exiled: { code: CardCode; copies: number }[];
		} {
			const cardStats: Record<CardCode, CardStat> = {};
			for (const [code, s] of stats) {
				// A card no deck ran has no row: its eligibility alone says nothing.
				if (!s.decks) continue;
				cardStats[code] = {
					decks: s.decks,
					bought: s.bought,
					cut: s.cut,
					// A deck that ran the card could include it, whatever its final options say.
					eligible: Math.max(s.eligible, s.decks),
					investigators: topCounts(s.by, 3).map((x) => x.code)
				};
			}
			return {
				decks,
				cardStats,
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
