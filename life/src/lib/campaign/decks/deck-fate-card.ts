/** A deck's fate measured against its investigator's card. */
import { cardByCode } from '$lib/card-data';
import { readDeckFate, withImpliedEnd, type DeckFate } from './deck-fate';

/** What a deck's investigator is: their code, and the front they were played with when another. */
interface FateInvestigator {
	investigatorCode: string;
	alternateFrontCode?: string | null;
}

/** The front the investigator was played with, whose health and sanity their trauma meets. */
export function investigatorLimits(investigator: FateInvestigator): {
	health: number | null;
	sanity: number | null;
} {
	const card = cardByCode(investigator.alternateFrontCode || investigator.investigatorCode);
	return { health: card?.health ?? null, sanity: card?.sanity ?? null };
}

/** A recorded fate with the end its trauma implies when none is recorded; null when there is none. */
export function effectiveFate(raw: unknown, investigator: FateInvestigator): DeckFate | null {
	const fate = readDeckFate(raw);
	if (!fate) return null;
	const { health, sanity } = investigatorLimits(investigator);
	return withImpliedEnd(fate, health, sanity);
}
