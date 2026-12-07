/** A deck's trauma measured against its investigator's card. */
import { cardByCode } from '$lib/card-data';
import { readDeckTrauma, withImpliedEnd, type DeckTrauma } from './deck-trauma';

/** What a deck's investigator is: their code, and the front they were played with when another. */
interface TraumaInvestigator {
	investigatorCode: string;
	alternateFrontCode?: string | null;
}

/** The front the investigator was played with, whose health and sanity their trauma meets. */
export function investigatorLimits(investigator: TraumaInvestigator): {
	health: number | null;
	sanity: number | null;
} {
	const card = cardByCode(investigator.alternateFrontCode || investigator.investigatorCode);
	return { health: card?.health ?? null, sanity: card?.sanity ?? null };
}

/** Recorded trauma with the end it implies when none is recorded; null when there is none. */
export function effectiveTrauma(raw: unknown, investigator: TraumaInvestigator): DeckTrauma | null {
	const trauma = readDeckTrauma(raw);
	if (!trauma) return null;
	const { health, sanity } = investigatorLimits(investigator);
	return withImpliedEnd(trauma, health, sanity);
}
