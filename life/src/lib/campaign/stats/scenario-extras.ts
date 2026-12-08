/**
 * The Extra tab's per-scenario choices: what the players chose that the campaign log never records
 * (which Hastur they faced at Dim Carcosa). campaign-data declares them (`scenarioMeta[].choices`
 * and `-en.scenarioChoices`); here they are resolved with their labels. Answers are stored in the
 * reserved `__choice` section.
 */
import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import { LOG_TAB_CHOICES } from '$lib/campaign/records/extra-fields';
import { scenarioMetaOf } from '../utils/scenario-meta';

export interface ScenarioChoiceOption {
	value: string;
	label: string;
}

export interface ScenarioChoiceDef {
	id: string;
	label: string;
	/** Options with resolved labels (empty for a `counter` control). */
	options: ScenarioChoiceOption[];
	/** Editor control: dropdown (default), radio, a numeric counter, or a filtered card picker. */
	control: 'dropdown' | 'radio' | 'counter' | 'cards';
	/** `counter` bounds. */
	min?: number;
	max?: number;
	/** For the `cards` control: restricts the searchable pool (type / subtype / trait / code). */
	cardFilter?: { types?: string[]; subtypes?: string[]; traits?: string[]; codes?: string[] };
	/** Editor flow position relative to the universal Resolution + Victory-display fields (ArkhamCards
	 *  order): absent → before both; `'resolution'` → between them; `'victory'` → after the victory field. */
	after?: 'resolution' | 'victory';
}

/** The manual choices campaign-data declares for a scenario, resolved with labels. */
export function choicesForScenario(log: CampaignLog, scenario: string): ScenarioChoiceDef[] {
	const choices = scenarioMetaOf(log, scenario)?.choices;
	if (!choices?.length) return [];
	return choices.map((c) => {
		const en = log.en.scenarioChoices?.[`${scenario}.${c.id}`];
		return {
			id: c.id,
			label: en?.label ?? c.id,
			options: c.options.map((o) => ({ value: o, label: en?.options?.[o] ?? o })),
			control: c.control ?? 'dropdown',
			min: c.min,
			max: c.max,
			cardFilter: c.cardFilter,
			after: c.after
		};
	});
}

/** The questions the Extra tab asks for a scenario: its choices but those the Log tab asks. */
export function extraChoices(log: CampaignLog, scenario: string): ScenarioChoiceDef[] {
	return choicesForScenario(log, scenario).filter(
		(c) => !LOG_TAB_CHOICES.has(`${scenario}.${c.id}`)
	);
}

/** The choices a standalone scenario declares in the `side` catalogue. A side story's answers are
 *  stored on its own play, since `__choice` is keyed by scenario and a side story can be played
 *  more than once. */
export function choicesForStandalone(standalone: string): ScenarioChoiceDef[] {
	const log = getCampaignLog('side');
	return log ? choicesForScenario(log, standalone) : [];
}
