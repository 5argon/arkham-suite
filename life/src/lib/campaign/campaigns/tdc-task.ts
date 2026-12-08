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
import { scenarioChoicesFromLogs, type LocalLog } from '$lib/campaign/records/recorded-state';
import { cardByCode } from '$lib/card-data';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import type { CampaignLogEntry, DeckRecord } from '$lib/database/document';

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

/** An investigator's task and where it comes from: picked in the log, the task card in their deck, or
 *  the group's only unclaimed pick. */
export interface ResolvedTask {
	task: string;
	from: 'picked' | 'deck' | 'leftover';
}

const slug = (name: string) =>
	name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_|_$/g, '');

/**
 * Each investigator's task, keyed by canonical investigator code: the one picked, else the task card
 * in their deck's last version, else the group's only unclaimed pick (ArkhamCards records which tasks
 * were picked, not by whom) when one investigator is left without one. Worked out whenever it's read
 * and never stored, so a guess never looks like something the player entered.
 */
export function resolveTasks(
	log: CampaignLog,
	decks: readonly Pick<DeckRecord, 'investigator' | 'versions'>[],
	logs: readonly CampaignLogEntry[]
): Map<string, ResolvedTask> {
	const out = new Map<string, ResolvedTask>();
	const cards = taskCards(log);
	if (!cards.length) return out;
	const byBase = new Map(cards.map((c) => [c.slice(0, 5), c]));
	const choices = scenarioChoicesFromLogs(logs);
	const unclaimed: string[] = [];
	for (const deck of decks) {
		const who = canonInvestigator(deck.investigator.investigatorCode);
		const picked = taskOf(choices, who);
		if (picked) {
			out.set(who, { task: picked, from: 'picked' });
			continue;
		}
		const inDeck = parseDeckVersions(deck)
			.at(-1)
			?.entries.map(([code]) => byBase.get(code.slice(0, 5)))
			.find((t) => t !== undefined);
		if (inDeck) out.set(who, { task: inDeck, from: 'deck' });
		else unclaimed.push(who);
	}
	if (unclaimed.length === 1) {
		const bySlug = new Map(cards.map((c) => [slug(cardByCode(c)?.name ?? ''), c]));
		const taken = new Set([...out.values()].map((t) => t.task));
		const left = logs
			.filter((l) => l.key.startsWith('hidden.picked_'))
			.map((l) => bySlug.get(l.key.slice('hidden.picked_'.length)))
			.filter((t): t is string => !!t && !taken.has(t));
		if (left.length === 1) out.set(unclaimed[0], { task: left[0], from: 'leftover' });
	}
	return out;
}

/** The Extra answers with every resolved task written into the task pick, for the profile's
 *  statistics; the record itself keeps only what was picked. */
export function withResolvedTasks(
	choices: Record<string, string>,
	tasks: ReadonlyMap<string, ResolvedTask>
): Record<string, string> {
	if (!tasks.size) return choices;
	const pairs = new Map([...tasks].map(([who, t]) => [who, t.task]));
	const { cards, investigators } = encodeCardPairs(pairs);
	return {
		...choices,
		[`${TASK_SCENARIO}.${TASK_CHOICE}`]: cards,
		[`${TASK_SCENARIO}.${bearerChoiceId(TASK_CHOICE)}`]: investigators
	};
}
