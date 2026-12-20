import type { Card } from '@5argon/arkham-kohaku';

/** One tooltip shared by several hover targets; render it once with `<HoverTip {tip} />`. */
export class HoverTipState {
	visible = $state(false);
	ref = $state<HTMLElement | null>(null);
	/** Plain text, used when there is no title. */
	text = $state('');
	title = $state('');
	/** Muted lines under the title, or under the card. */
	details = $state<string[]>([]);
	/** Shown as its card line, in place of the title. */
	card = $state<Card | null>(null);
	/** Blocks of text one under another, a line between each; used when there is no text. */
	sections = $state<string[]>([]);
	/** The sections are rule text from the string package, drawn with its card icons. */
	rule = $state(false);

	showText = (text: string, e: MouseEvent) => {
		if (!text) return;
		this.text = text;
		this.title = '';
		this.details = [];
		this.card = null;
		this.sections = [];
		this.#open(e);
	};

	/** Empty sections are skipped; a line break inside one starts a paragraph. `rule` for rule text
	 *  from the string package. */
	showSections = (sections: string[], e: MouseEvent, rule = false) => {
		const kept = sections.filter(Boolean);
		if (!kept.length) return;
		this.text = '';
		this.title = '';
		this.details = [];
		this.card = null;
		this.sections = kept;
		this.rule = rule;
		this.#open(e);
	};

	/** The card's line, with a muted line under it when `detail` is given. */
	showCard = (card: Card, e: MouseEvent, detail?: string) => {
		this.text = '';
		this.title = '';
		this.details = detail ? [detail] : [];
		this.card = card;
		this.sections = [];
		this.#open(e);
	};

	/** Empty details are skipped; nothing shows when everything is empty. */
	show = (title: string, detail: string | string[], e: MouseEvent) => {
		const details = (Array.isArray(detail) ? detail : [detail]).filter(Boolean);
		if (!title && !details.length) return;
		this.text = '';
		this.title = title;
		this.details = details;
		this.card = null;
		this.sections = [];
		this.#open(e);
	};

	hide = () => {
		this.visible = false;
	};

	#open(e: MouseEvent) {
		this.ref = e.currentTarget as HTMLElement;
		this.visible = true;
	}
}
