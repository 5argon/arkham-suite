/** A deck chain's versions, each parsed once from its stored ArkhamDB JSON. */
import type { CardCode } from '@5argon/arkham-kohaku';

/** The ArkhamDB deck JSON fields read here. */
interface AhdbDeckJson {
	name?: string;
	slots?: Record<string, number>;
	ignoreDeckLimitSlots?: Record<string, number>;
	taboo_id?: number | null;
	meta?: string;
	xp_spent?: number | null;
	xp?: number | null;
	xp_adjustment?: number | null;
}

/** One deck version's in-play cards. */
export interface DeckVersionSlots {
	sequenceIndex: number;
	/** Main slots, then ignore-deck-limit slots. The side deck never counts. */
	entries: [CardCode, number][];
	/** ArkhamDB deck meta, a JSON string (`{ cus_<code>: "optIdx|checked,…", faction_selected, … }`). */
	meta?: string;
	name?: string;
	/** The XP ArkhamDB recorded as spent going into this version; null when it recorded none. */
	xpSpent: number | null;
	/** The XP ArkhamDB gave this version to spend: what the previous one left unspent plus what was
	 *  earned since, before `xpAdjustment`; null when it recorded none. */
	xpAvailable?: number | null;
	/** ArkhamDB's manual change to `xpAvailable`. */
	xpAdjustment?: number;
	/** Customizable card → the boxes ticked per option index, options without a tick left out. */
	customizations: Record<CardCode, Record<number, number>>;
	/** The taboo list it was built with; null for none. */
	tabooId?: number | null;
}

/** The `cus_<code>: "option|ticks,…"` entries of a deck meta; an unreadable meta has none. */
function parseCustomizations(meta: string | undefined): Record<CardCode, Record<number, number>> {
	const out: Record<CardCode, Record<number, number>> = {};
	if (!meta) return out;
	let parsed: Record<string, unknown>;
	try {
		parsed = JSON.parse(meta) as Record<string, unknown>;
	} catch {
		return out;
	}
	for (const [key, value] of Object.entries(parsed ?? {})) {
		if (!key.startsWith('cus_') || typeof value !== 'string') continue;
		const ticks: Record<number, number> = {};
		for (const seg of value.split(',')) {
			const [option, ticked] = seg.split('|').map((x) => parseInt(x, 10));
			if (Number.isFinite(option) && Number.isFinite(ticked) && ticked > 0) ticks[option] = ticked;
		}
		out[key.slice(4)] = ticks;
	}
	return out;
}

/** Every box ticked on a version's customizable cards. */
export function customizationTicks(v: DeckVersionSlots): number {
	let ticks = 0;
	for (const options of Object.values(v.customizations))
		for (const n of Object.values(options)) ticks += n;
	return ticks;
}

/** Each version of a deck; unparsable ones are skipped. */
export function parseDeckVersions(deck: {
	versions: { sequenceIndex: number; ahdbJson: string }[];
}): DeckVersionSlots[] {
	const out: DeckVersionSlots[] = [];
	for (const v of deck.versions) {
		let ahdb: AhdbDeckJson;
		try {
			ahdb = JSON.parse(v.ahdbJson) as AhdbDeckJson;
		} catch {
			continue;
		}
		out.push({
			sequenceIndex: v.sequenceIndex,
			entries: [
				...Object.entries(ahdb.slots ?? {}),
				...Object.entries(ahdb.ignoreDeckLimitSlots ?? {})
			],
			meta: ahdb.meta,
			name: ahdb.name,
			xpSpent: typeof ahdb.xp_spent === 'number' ? ahdb.xp_spent : null,
			xpAvailable: typeof ahdb.xp === 'number' ? ahdb.xp : null,
			...(typeof ahdb.xp_adjustment === 'number' && ahdb.xp_adjustment
				? { xpAdjustment: ahdb.xp_adjustment }
				: {}),
			customizations: parseCustomizations(ahdb.meta),
			...(typeof ahdb.taboo_id === 'number' && ahdb.taboo_id > 0 ? { tabooId: ahdb.taboo_id } : {})
		});
	}
	return out;
}

/** The deck size chosen in a deck's meta (Mandy Thompson's); ArkhamDB writes it as text. */
export function deckSizeOf(meta: Record<string, unknown>): number | null {
	const size = Number(meta['deck_size_selected'] ?? NaN);
	return Number.isInteger(size) && size > 0 ? size : null;
}

/** The cards of the second deck a version's meta holds, in no quantity (parallel Jim Culver's spirit
 *  deck). */
export function extraDeckOf(meta: string | undefined): CardCode[] {
	try {
		const { extra_deck } = JSON.parse(meta ?? '{}') as { extra_deck?: unknown };
		return typeof extra_deck === 'string' ? extra_deck.split(',').filter(Boolean) : [];
	} catch {
		return [];
	}
}
