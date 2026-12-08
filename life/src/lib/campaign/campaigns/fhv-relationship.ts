/** The Feast of Hemlock Vale's Relationship Level boxes, as printed on each resident's card in the log. */

/** Boxes on a resident's card; Judith Park and Theo Peters have one more. */
export function relationshipBoxes(resident: string): number {
	return resident === 'judith' || resident === 'theo' ? 7 : 6;
}
