import * as m from '$lib/paraglide/messages.js';
import { outcomeLabel } from '$lib/campaign/outcomes/outcome-label';
import type { StandaloneRecord } from '$lib/database/document';
import type { DraftFilter } from '$lib/database/repository';
import type { StandaloneVerdictFilter } from '$lib/database/standalone-list';

export function standaloneSourceLabel(source: StandaloneRecord['source']): string {
	return source === 'pack' ? m.archive_source_pack() : m.archive_source_campaign();
}

export function standaloneVerdictLabel(verdict: StandaloneVerdictFilter): string {
	if (verdict === 'won') return outcomeLabel('win');
	if (verdict === 'lost') return outcomeLabel('loss');
	return outcomeLabel(null);
}

/** The Draft Mode facet's choices, among those the archive holds. */
export function draftFilterOptions(held: DraftFilter[]): { value: DraftFilter; label: string }[] {
	const label: Record<DraftFilter, string> = {
		on: m.archive_filter_draft_on(),
		off: m.archive_filter_draft_off()
	};
	return held.map((value) => ({ value, label: label[value] }));
}
