/** Accessors over the campaign-log definitions in `@5argon/arkham-campaign-data`. A kohaku campaign
 *  value (`eote`) and a data code (`eoe`) are both accepted. */
import { getCampaignLog, playableScenarios } from '@5argon/arkham-campaign-data';
import type { CampaignLog, LogSectionDef } from '@5argon/arkham-campaign-data';
import { capitalizeFirst } from '../utils/entry-text';
import { baseFamilyOfCode, RETURN_TO_NAME } from './campaign-family';
import { noteKey } from './log-keys';

export type { CampaignLog, LogSectionDef };

export function loadCampaignLog(campaignCode: string | null | undefined): CampaignLog | undefined {
	if (!campaignCode) return undefined;
	return getCampaignLog(campaignCode);
}

/** Player-facing sections in sheet order. */
export function visibleSections(log: CampaignLog): LogSectionDef[] {
	return log.db.sections.filter((s) => !s.hidden && s.id !== 'hidden');
}

/** The section title as printed on the campaign log sheet. */
export function sectionTitle(log: CampaignLog, sectionId: string): string {
	return log.en.sections[sectionId] ?? sectionId;
}

/** A partner / key / supply / glyph item's label. */
export function itemLabel(log: CampaignLog, itemId: string): string {
	return log.en.items?.[itemId] ?? itemId;
}

/** A log entry's text as printed, by its `"section.id"` key. */
export function entryLabel(log: CampaignLog, key: string): string {
	return log.en.entries?.[key]?.text ?? key;
}

/** Story scenarios in campaign order (no interludes or epilogues). */
export function campaignScenarios(log: CampaignLog): string[] {
	return playableScenarios(log);
}

/** A campaign log portrait (a resident, a missing person, a partner), shared by its Return To. */
export function portraitUrl(campaignCode: string, id: string): string {
	return `/image/campaign/portrait/${baseFamilyOfCode(campaignCode)}/${id}.png`;
}

/** A scenario's display name from campaign-data. A `return_to_` id the log doesn't list is "Return
 *  to" its base scenario's name (an original campaign names only its own; Return to The Path to
 *  Carcosa keeps the base ids from Echoes of the Past on); other unknown ids pass through. */
export function scenarioName(campaignCode: string, scenarioId: string): string {
	const names = getCampaignLog(campaignCode)?.en.scenarioNames;
	const base = scenarioId.replace(/^return_to_/, '');
	const baseName = base !== scenarioId ? names?.[base] : undefined;
	return names?.[scenarioId] ?? (baseName ? RETURN_TO_NAME + baseName : scenarioId);
}

/** An ending's log entry as its label: the printed text without a leading "the investigators" and
 *  without its final full stop. Null when the log has no text for it, or the text names someone
 *  (`#name#`), so the caller keeps a label of its own. */
export function endingLabel(campaignCode: string, key: string): string | null {
	const raw = getCampaignLog(campaignCode)?.en.entries?.[noteKey(key)]?.text;
	if (!raw || raw.includes('#')) return null;
	return tidyEndingText(raw);
}

/** An ending's text as a label: markup gone, capitalised, without a leading "the investigators" or
 *  the closing full stop. */
export function tidyEndingText(raw: string): string {
	return capitalizeFirst(
		raw
			.replace(/<\/?[a-z]+>/g, '')
			.replace(/\[\[([^\]]+)\]\]/g, '$1')
			.trim()
			.replace(/^the investigators\s+/i, '')
			.replace(/(?<!\.)\.$/, '')
	);
}

/** A log entry's printed text by its `"section.id"` key (a bare id means `campaign_notes`), with
 *  HTML tags and `[[card]]` links removed and the first letter capitalized. `[token]` glyphs and
 *  `#name#` are kept. */
export function logText(campaignCode: string, key: string): string {
	const text = getCampaignLog(campaignCode)?.en.entries?.[noteKey(key)]?.text ?? key;
	return capitalizeFirst(
		text
			.replace(/<\/?[a-z]+>/g, '')
			.replace(/\[\[([^\]]+)\]\]/g, '$1')
			.trim()
	);
}
