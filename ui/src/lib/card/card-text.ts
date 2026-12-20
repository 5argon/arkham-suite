/**
 * The text of one side of a card, already made into HTML.
 */
export interface CardSideHtml {
	traits?: string;
	text?: string;
	flavor?: string;
	customization?: string;
}

export interface CardTextHtml {
	front: CardSideHtml;
	back?: CardSideHtml;
}
