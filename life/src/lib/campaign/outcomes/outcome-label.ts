import * as m from '$lib/paraglide/messages.js';
import type { EndingKind } from './clear-status';

/** An outcome's name, the same on every page: Best win, Win, Special, Loss, or No outcome recorded. */
export function outcomeLabel(kind: EndingKind | null): string {
	switch (kind) {
		case 'best':
			return m.shared_outcome_best();
		case 'win':
			return m.shared_outcome_win();
		case 'special':
			return m.shared_outcome_special();
		case 'loss':
			return m.shared_outcome_loss();
		default:
			return m.shared_outcome_none();
	}
}
