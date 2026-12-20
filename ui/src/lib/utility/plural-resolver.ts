export interface PluralMessage {
	zero?: string;
	one?: string;
	other?: string;
}

/** Picks the wording for a count. `zero` and `one` fall back to `other` when left out. */
export class PluralResolver {
	private message: (count: number) => PluralMessage;
	constructor(message: (count: number) => PluralMessage) {
		this.message = message;
	}

	public resolve(count: number): string {
		const message = this.message(count);
		if (count === 0 && message.zero) return message.zero;
		if (count === 1 && message.one) return message.one;
		return message.other ?? '';
	}
}
