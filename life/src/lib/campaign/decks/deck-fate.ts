/**
 * What a campaign did to an investigator, recorded on their deck: the trauma they ended it with, and
 * how it ended for them when it took them out.
 */

/** How a campaign took an investigator out. */
export type DeckEnd = 'killed' | 'insane' | 'devoured';
export const DECK_ENDS: readonly DeckEnd[] = ['killed', 'insane', 'devoured'];

export interface DeckFate {
	/** Physical trauma at the campaign's end. */
	physical?: number;
	/** Mental trauma at the campaign's end. */
	mental?: number;
	end?: DeckEnd;
}

/** The most trauma of a kind recorded. */
export const MAX_TRAUMA = 20;

const traumaCount = (v: unknown): number =>
	typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(MAX_TRAUMA, Math.floor(v)) : 0;

/** A recorded fate with only what it holds; null when it holds nothing or isn't one. */
export function readDeckFate(raw: unknown): DeckFate | null {
	if (!raw || typeof raw !== 'object') return null;
	const r = raw as Record<string, unknown>;
	const physical = traumaCount(r.physical);
	const mental = traumaCount(r.mental);
	const end = DECK_ENDS.find((e) => e === r.end);
	if (!physical && !mental && !end) return null;
	return {
		...(physical ? { physical } : {}),
		...(mental ? { mental } : {}),
		...(end ? { end } : {})
	};
}

/**
 * The end trauma alone brings, as ArkhamCards decides it: physical trauma reaching the investigator's
 * health kills them, else mental trauma reaching their sanity drives them insane. It is worked out,
 * never recorded, so lowering the trauma brings them back.
 */
export function impliedEnd(
	fate: DeckFate,
	health: number | null | undefined,
	sanity: number | null | undefined
): DeckEnd | undefined {
	if (health && (fate.physical ?? 0) >= health) return 'killed';
	if (sanity && (fate.mental ?? 0) >= sanity) return 'insane';
	return undefined;
}

/** A fate with its end: the one recorded, which trauma can't undo, else the one trauma implies. */
export function withImpliedEnd(
	fate: DeckFate,
	health: number | null | undefined,
	sanity: number | null | undefined
): DeckFate {
	if (fate.end) return fate;
	const end = impliedEnd(fate, health, sanity);
	return end ? { ...fate, end } : fate;
}
