/**
 * What a recorded campaign writes on its log sheet: a value for each slot id (see the README in
 * `life/scripts/campaign-log-sheets`). Only the first four decks have columns, as on the sheet.
 */
import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import { cardByCode } from '$lib/card-data';
import { chaosTokenCode, chaosTokenOrder } from '@5argon/arkham-kohaku';
import * as m from '$lib/paraglide/messages.js';
import { canonInvestigator, investigatorName } from '$lib/campaign/decks/card-identity';
import { SCARLET_KEY_NPC_BEARERS } from '$lib/campaign/campaigns/tsk/bearers';
import { taskOf } from '$lib/campaign/campaigns/tdc-task';
import { DECK_END_LABEL } from '$lib/campaign/decks/deck-end-label';
import { effectiveTrauma } from '$lib/campaign/decks/deck-trauma-card';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
import { itemLabel } from '$lib/campaign/records/campaign-log-source';
import {
	CROSSED_MARK,
	RESERVED,
	entriesInSection,
	firstNumber,
	firstString,
	readPartner,
	hasCrossedMark,
	scenarioChoicesFromLogs,
	scenarioResolutionsFromLogs,
	scenarioSequence,
	scenarioSkippedFromLogs,
	scenarioXpFromLogs
} from '$lib/campaign/records/recorded-state';
import { capitalizeFirst, cleanEntryText } from '$lib/campaign/utils/entry-text';
import type { CampaignLogEntry, CampaignRecord, DeckRecord } from '$lib/database/document';
import type { SheetLine, SlotValue } from './types';

/** Investigator columns on every sheet. */
const COLUMNS = 4;
/** The campaign-data catalogue of side stories, whose notes a campaign can record. */
const SIDE_STORIES = 'side';

/** The experience a deck had left after its last upgrade, as its ArkhamDB versions recorded it. */
export function unspentXp(deck: DeckRecord): number | null {
	const last = deck.versions.at(-1);
	if (!last) return null;
	try {
		const json = JSON.parse(last.ahdbJson) as {
			xp?: number | null;
			xp_adjustment?: number | null;
			xp_spent?: number | null;
		};
		if (json.xp == null) return null;
		return json.xp + (json.xp_adjustment ?? 0) - (json.xp_spent ?? 0);
	} catch {
		return null;
	}
}

/** Story assets and weaknesses the campaign put in the deck: campaign cards in its last version, and
 *  weaknesses its first version didn't have. */
export function earnedStoryCards(deck: DeckRecord): string[] {
	const versions = parseDeckVersions(deck);
	const first = new Set(versions[0]?.entries.map(([code]) => code) ?? []);
	const names: string[] = [];
	for (const [code] of versions.at(-1)?.entries ?? []) {
		const card = cardByCode(code);
		if (!card) continue;
		const weakness = card.subtypeCode === 'weakness' || card.subtypeCode === 'basicweakness';
		if (card.encounterSet !== undefined || (weakness && !first.has(code))) {
			if (!names.includes(card.name)) names.push(card.name);
		}
	}
	return names;
}

/** A recorded entry as written in the log: its count and picked name filled in; null when no log
 *  knows it. A side story played in the campaign writes its own notes here too. */
function entryLine(log: CampaignLog, entry: CampaignLogEntry): SheetLine | null {
	const crossed = hasCrossedMark(entry.args);
	const text =
		log.en.entries[entry.key]?.text ?? getCampaignLog(SIDE_STORIES)?.en.entries[entry.key]?.text;
	if (text === undefined) {
		// A card the section records by its code (cultists, VIPs).
		const card = cardByCode(entry.key.slice(entry.key.indexOf('.') + 1));
		return card ? { text: card.name, crossed } : null;
	}
	let out = text;
	const n = firstNumber(entry.args);
	if (n !== undefined) out = out.replace(/#X#/g, String(n));
	const name = entry.args.find((a) => a.type === 'string' && a.value !== CROSSED_MARK)?.value;
	if (name) {
		const partners = log.db.sections.some((s) => s.type === 'partner');
		out = out.replace(
			/#name#/gi,
			partners ? itemLabel(log, name) : (cardByCode(name)?.name ?? name)
		);
	}
	return { text: capitalizeFirst(cleanEntryText(out)), crossed };
}

/** Campaigns whose scenarios aren't all played in one order: The Scarlet Keys' route, Hemlock Vale's
 *  surveys, The Drowned City's way through R'lyeh. */
const BRANCHING = new Set(['tskc', 'fhv', 'tdc']);

/**
 * The scenarios the sheet ticks: those the log or the Extra tab shows were played, every scenario and
 * interlude (and prologue) before the furthest one played (in a branching campaign only the
 * interludes, most of which are forced), and the epilogue
 * once its notes are recorded or the finale was won. Only the main run up to the epilogue counts
 * toward "furthest": a side scenario listed after it (Fatal Mirage, Turn Back Time) doesn't.
 */
export function playedScenarios(
	log: CampaignLog,
	logs: readonly CampaignLogEntry[],
	sequence: readonly string[] = scenarioSequence(log, logs)
): Set<string> {
	const skipped = new Set(scenarioSkippedFromLogs(logs));
	const played = new Set(
		[...sequence, ...Object.keys(scenarioResolutionsFromLogs(logs))].filter((s) => !skipped.has(s))
	);
	const meta = log.db.scenarioMeta ?? [];
	const epilogueAt = meta.findIndex((m) => m.type === 'epilogue');
	const main = epilogueAt >= 0 ? meta.slice(0, epilogueAt) : meta;
	let furthest = -1;
	main.forEach((m, i) => {
		if (m.type === 'story' && played.has(m.id)) furthest = i;
	});
	// A linear campaign plays every scenario on the way; a branching one only its interludes.
	const linear = !BRANCHING.has(baseFamilyOf(log));
	for (const m of main.slice(0, Math.max(0, furthest)))
		if ((m.type === 'interlude' || (linear && m.type === 'story')) && !skipped.has(m.id))
			played.add(m.id);

	const epilogue = meta[epilogueAt];
	if (epilogue) {
		const scenarioOf = new Map(log.db.entries.map((e) => [`${e.section}.${e.id}`, e]));
		const recorded = logs.map((l) => scenarioOf.get(l.key)).filter((e) => e !== undefined);
		const finale = [...main].reverse().find((m) => m.type === 'story');
		const won = recorded.some((e) => e.outcome === 'win' || e.outcome === 'special');
		if (
			recorded.some((e) => e.scenario === epilogue.id) ||
			(finale && played.has(finale.id) && won)
		)
			played.add(epilogue.id);
	}
	return played;
}

/** Every slot value a record fills. */
export function fillSheet(
	record: CampaignRecord,
	log: CampaignLog,
	logs: readonly CampaignLogEntry[]
): Map<string, SlotValue> {
	const out = new Map<string, SlotValue>();
	const text = (id: string, t: string | number | null | undefined) => {
		if (t !== null && t !== undefined && t !== '') out.set(id, { kind: 'text', text: String(t) });
	};
	const lines = (id: string, ls: SheetLine[]) => {
		if (ls.length) out.set(id, { kind: 'lines', lines: ls });
	};

	// ─── Investigators ─────────────────────────────────────────────────────────
	const killed: SheetLine[] = [];
	record.decks.forEach((deck, i) => {
		const name = investigatorName(deck.investigator.investigatorCode);
		const trauma = effectiveTrauma(deck.trauma, deck.investigator);
		if (trauma?.end) killed.push({ text: `${name} (${DECK_END_LABEL[trauma.end]()})` });
		if (i >= COLUMNS) return;
		const owner = record.participants.find((p) => p.playerCode === deck.ownerCode);
		text(`inv.${i}.player`, owner?.name);
		text(`inv.${i}.investigator`, name);
		text(`inv.${i}.xp`, unspentXp(deck));
		text(`inv.${i}.physical`, trauma?.physical || null);
		text(`inv.${i}.mental`, trauma?.mental || null);
		lines(
			`inv.${i}.assets`,
			earnedStoryCards(deck).map((t) => ({ text: t }))
		);
	});
	lines('killed', killed);

	// ─── Scenarios ─────────────────────────────────────────────────────────────
	const sequence = scenarioSequence(log, logs);
	for (const s of playedScenarios(log, logs, sequence)) {
		out.set(`scenario.${s}`, { kind: 'tick' });
		out.set(`scenario.${s}.2`, { kind: 'tick' });
	}
	const family = baseFamilyOf(log);
	if (family === 'dwl') {
		// The sheet prints both orders of the two openers; the play order picks the row.
		const ea = sequence.indexOf('extracurricular_activity');
		const hw = sequence.indexOf('the_house_always_wins');
		const eaFirst = ea >= 0 && (hw < 0 || ea < hw);
		const hwFirst = hw >= 0 && (ea < 0 || hw < ea);
		if (eaFirst) out.set('dwl.extracurricular_activity.first', { kind: 'tick' });
		if (eaFirst && hw >= 0) out.set('dwl.the_house_always_wins.second', { kind: 'tick' });
		if (hwFirst) out.set('dwl.the_house_always_wins.first', { kind: 'tick' });
		if (hwFirst && ea >= 0) out.set('dwl.extracurricular_activity.second', { kind: 'tick' });
	}
	if (family === 'tcu' && out.has('scenario.at_deaths_doorstep'))
		out.set('tcu.a_record_of_those_lost', { kind: 'tick' });
	for (const [s, xp] of Object.entries(scenarioXpFromLogs(logs))) text(`scenario.${s}.xp`, xp);

	// ─── Log sections ──────────────────────────────────────────────────────────
	for (const section of log.db.sections) {
		if (section.hidden) continue;
		const entries = entriesInSection(logs, section.id);
		if (section.type === 'count') {
			const n = firstNumber(entries[0]?.args ?? []) ?? 0;
			if (n > 0) {
				// The guides record these as tally marks (Yig's Fury, Chasing the Stranger, …).
				out.set(`count.${section.id}`, { kind: 'tally', n });
				out.set(`boxes.${section.id}`, { kind: 'count', n });
				out.set(`grid.${section.id}`, { kind: 'count', n });
			}
			continue;
		}
		if (section.type === 'relationship') {
			const level = firstNumber(entries.find((e) => e.key === section.id)?.args ?? []) ?? 0;
			if (level > 0) out.set(`boxes.${section.id}`, { kind: 'count', n: level });
		}
		// Sections with a shape of their own (supplies, keys, partners, glyphs) are written by their
		// campaign's own code; these are lists of entries.
		if (!['notes', 'cards', 'checklist', 'relationship'].includes(section.type)) continue;
		const written = entries.filter((e) => e.key !== section.id);
		lines(
			`section.${section.id}`,
			written.map((e) => entryLine(log, e)).filter((l): l is SheetLine => l !== null)
		);
		// A name printed on the sheet with a box beside it is ticked once recorded.
		for (const e of written) out.set(`item.${e.key}`, { kind: 'tick' });
	}
	fillCampaignParts(out, record, log, logs);
	return out;
}

/** What only some sheets have: keys and city codes, supplies, task boxes, the expedition team, seals,
 *  and the chaos bag. */
function fillCampaignParts(
	out: Map<string, SlotValue>,
	record: CampaignRecord,
	log: CampaignLog,
	logs: readonly CampaignLogEntry[]
) {
	const family = baseFamilyOf(log);
	const decks = record.decks.slice(0, COLUMNS);
	const column = (investigator: string) =>
		decks.findIndex(
			(d) => canonInvestigator(d.investigator.investigatorCode) === canonInvestigator(investigator)
		);
	const recorded = new Set(logs.map((l) => l.key));

	for (const section of log.db.sections) {
		if (section.hidden) continue;
		const entries = entriesInSection(logs, section.id);
		if (section.type === 'scarletKeys') {
			// The box is ticked while an investigator bears the key; the Bearer column names who does.
			for (const e of entries) {
				const bearer = firstString(e.args);
				if (!bearer) continue;
				const npc = SCARLET_KEY_NPC_BEARERS.find((n) => n.code === bearer);
				if (!npc && column(bearer) >= 0) out.set(`item.${e.key}`, { kind: 'tick' });
				out.set(`item.${e.key}.bearer`, {
					kind: 'text',
					text: npc ? npc.name : investigatorName(bearer)
				});
			}
		} else if (section.type === 'supplies') {
			const byColumn = new Map<number, SheetLine[]>();
			for (const e of entries) {
				const [investigator, supply] = e.key.slice(section.id.length + 1).split('.');
				const i = column(investigator);
				if (i < 0 || !supply) continue;
				const n = firstNumber(e.args);
				const name = itemLabel(log, supply);
				byColumn.set(i, [
					...(byColumn.get(i) ?? []),
					{ text: n && n > 1 ? `${name} ×${n}` : name }
				]);
			}
			for (const [i, ls] of byColumn) out.set(`inv.${i}.supplies`, { kind: 'lines', lines: ls });
		} else if (section.type === 'investigatorCount') {
			// TDC's task progress fills the boxes under each investigator, its task named above them.
			const choices = scenarioChoicesFromLogs(logs);
			decks.forEach((d, i) => {
				const task = taskOf(choices, d.investigator.investigatorCode);
				if (task)
					out.set(`inv.${i}.taskName`, { kind: 'text', text: cardByCode(task)?.name ?? task });
			});
			for (const e of entries) {
				const i = column(e.key.slice(section.id.length + 1));
				const n = firstNumber(e.args) ?? 0;
				if (i >= 0 && n > 0) out.set(`inv.${i}.task`, { kind: 'count', n });
			}
		} else if (section.type === 'partner') {
			for (const e of entries) {
				const pid = e.key.slice(section.id.length + 1);
				const marks = readPartner(e.args);
				if (marks.nameCrossed) out.set(`eoe.partner.${pid}.name`, { kind: 'strike' });
				if (marks.damage > 0)
					out.set(`eoe.partner.${pid}.damage`, { kind: 'text', text: String(marks.damage) });
				if (marks.horror > 0)
					out.set(`eoe.partner.${pid}.horror`, { kind: 'text', text: String(marks.horror) });
			}
		} else if (section.type === 'seals') {
			const seals = entries.map((e) => ({
				text: m.archive_seal({ letter: e.key.slice(e.key.lastIndexOf('_') + 1).toUpperCase() })
			}));
			if (seals.length) out.set(`section.${section.id}`, { kind: 'lines', lines: seals });
		}
	}

	if (family === 'tskc') {
		// A city's tag gets its travel code when the guide's section that writes it was reached.
		const reached = new Set(
			log.db.entries.filter((e) => recorded.has(`${e.section}.${e.id}`)).map((e) => e.scenario)
		);
		for (const [city, { code, by, note }] of Object.entries(TSK_CITY_CODES))
			if (by.some((s) => reached.has(s)) || (note && recorded.has(note)))
				out.set(`tskc.city.${city}`, { kind: 'text', text: code });
	}

	// ─── Chaos bag ─────────────────────────────────────────────────────────────
	const bag = new Map(
		entriesInSection(logs, RESERVED.chaosBag).map((e) => [e.key, firstNumber(e.args) ?? 0])
	);
	const tokens = chaosTokenOrder.flatMap((t) =>
		Array.from({ length: bag.get(chaosTokenCode[t]) ?? 0 }, () => t)
	);
	if (tokens.length) out.set('chaosBag', { kind: 'tokens', tokens });
}

/** The Scarlet Keys' city tags the log can tell were written: the code, the guide sections (by
 *  their file) that write it, or a note recorded with it. */
const TSK_CITY_CODES: Readonly<Record<string, { code: string; by: string[]; note?: string }>> = {
	london: { code: '27–H', by: ['19_ringing_hollow'] },
	kuala_lumpur: { code: '46–Q', by: ['20_blood_sweat_and_tea'] },
	hong_kong: { code: '50–S', by: ['20_blood_sweat_and_tea'] },
	manokwari: { code: '45–P', by: [], note: 'campaign_notes.dr_irawan_traveled_to_new_guinea' }
};
