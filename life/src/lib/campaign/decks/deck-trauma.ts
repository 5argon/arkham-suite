/**
 * Trauma, death and insanity, as the rules call them: what a campaign did to an investigator, recorded
 * on their deck. The trauma they ended it with, and whether it killed them, drove them insane or
 * devoured them.
 */

/** How a campaign took an investigator out: killed, driven insane or devoured. */
export type DeckEnd = 'killed' | 'insane' | 'devoured';
export const DECK_ENDS: readonly DeckEnd[] = ['killed', 'insane', 'devoured'];

export interface DeckTrauma {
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

/** Recorded trauma with only what it holds; null when it holds nothing or isn't any. */
export function readDeckTrauma(raw: unknown): DeckTrauma | null {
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
	trauma: DeckTrauma,
	health: number | null | undefined,
	sanity: number | null | undefined
): DeckEnd | undefined {
	if (health && (trauma.physical ?? 0) >= health) return 'killed';
	if (sanity && (trauma.mental ?? 0) >= sanity) return 'insane';
	return undefined;
}

/** Trauma with its end: the one recorded, which trauma can't undo, else the one trauma implies. */
export function withImpliedEnd(
	trauma: DeckTrauma,
	health: number | null | undefined,
	sanity: number | null | undefined
): DeckTrauma {
	if (trauma.end) return trauma;
	const end = impliedEnd(trauma, health, sanity);
	return end ? { ...trauma, end } : trauma;
}
