/** Campaign-wide counts that the campaign log prints as a row of boxes to tick. */

/** Boxes printed for a count, by `"<base campaign>.<section>"`; a Return To uses its base's log. */
const PRINTED_BOXES: Readonly<Record<string, number>> = {
	'ptc.doubt': 8,
	'ptc.conviction': 8
};

/** The boxes the log prints for a count section of a base campaign family; null when the log writes
 *  it some other way. */
export function printedCountBoxes(family: string, section: string): number | null {
	return PRINTED_BOXES[`${family}.${section}`] ?? null;
}
