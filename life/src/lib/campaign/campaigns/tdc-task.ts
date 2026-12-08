/** The Drowned City's tasks: each investigator's task card and its progress boxes in the log. */
import type { CampaignLog } from '@5argon/arkham-campaign-data';
import { canonInvestigator } from '$lib/campaign/decks/card-identity';
import {
	bearerChoiceId,
	decodeCardPairs,
	encodeCardPairs,
	readExtras,
	setExtra
} from '$lib/campaign/records/extra-fields';
import type { LocalLog } from '$lib/campaign/records/recorded-state';

/** Task progress boxes under each investigator in the log. */
export const TASK_PROGRESS_BOXES = 12;

/** Stored where One Last Job's choices are (`LOG_TAB_CHOICES`), a card per investigator. */
const TASK_SCENARIO = 'one_last_job';
const TASK_CHOICE = 'task_assignment';
const CARDS_FIELD = `choice.${TASK_CHOICE}` as const;
const HOLDERS_FIELD = `choice.${bearerChoiceId(TASK_CHOICE)}` as const;

/** The task cards an investigator can take, as the campaign's task choice offers them. */
export function taskCards(log: CampaignLog): string[] {
	const choice = log.db.scenarioMeta
		?.find((s) => s.id === TASK_SCENARIO)
		?.choices?.find((c) => c.id === TASK_CHOICE);
	return choice?.cardFilter?.codes ?? [];
}

/** The task card an investigator took, from the Extra `task_assignment` picks paired by position with
 *  their holders; null when none names them. */
export function taskOf(
	choices: Readonly<Record<string, string>>,
	investigator: string
): string | null {
	const codes = (choices[`${TASK_SCENARIO}.${TASK_CHOICE}`] ?? '').split(',');
	const holders = (choices[`${TASK_SCENARIO}.${bearerChoiceId(TASK_CHOICE)}`] ?? '').split(',');
	const who = canonInvestigator(investigator);
	const i = holders.findIndex((h) => h && canonInvestigator(h) === who);
	return i >= 0 && codes[i] ? codes[i] : null;
}

/** The logs with an investigator's task set (null clears it), stored as the same Extra answer. */
export function withTask(logs: LocalLog[], investigator: string, task: string | null): LocalLog[] {
	const extras = readExtras(logs, TASK_SCENARIO);
	const pairs = decodeCardPairs(extras[CARDS_FIELD] ?? '', extras[HOLDERS_FIELD] ?? '');
	const who = canonInvestigator(investigator);
	for (const holder of [...pairs.keys()])
		if (canonInvestigator(holder) === who) pairs.delete(holder);
	if (task) pairs.set(investigator, task);
	const { cards, investigators } = encodeCardPairs(pairs);
	return setExtra(
		setExtra(logs, TASK_SCENARIO, CARDS_FIELD, cards || null),
		TASK_SCENARIO,
		HOLDERS_FIELD,
		investigators || null
	);
}
