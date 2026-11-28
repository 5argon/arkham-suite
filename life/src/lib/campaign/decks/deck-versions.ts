/** A deck chain's versions, each parsed once from its stored ArkhamDB JSON. */
import type { CardCode } from '@5argon/arkham-kohaku';

/** The ArkhamDB deck JSON fields read here. */
interface AhdbDeckJson {
	name?: string;
	slots?: Record<string, number>;
	ignoreDeckLimitSlots?: Record<string, number>;
	meta?: string;
	xp_spent?: number | null;
	exile_string?: string | null;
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
	/** Cards exiled going into this version, one entry per copy. */
	exiled: CardCode[];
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
			exiled: ahdb.exile_string ? ahdb.exile_string.split(',').filter(Boolean) : []
		});
	}
	return out;
}
