/**
 * What a recorded campaign writes on its log sheet: a value for each slot id (see the README in
 * `life/scripts/campaign-log-sheets`). Only the first four decks have columns, as on the sheet.
 */
import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import { cardByCode } from '$lib/card-data';
import { REWARDS } from '$lib/campaign/rewards/reward-defs';
import { chaosTokenCode, chaosTokenOrder } from '@5argon/arkham-kohaku';
import {
	campaignInvestigatorOf,
	canonInvestigator,
	deckFrontCode,
	investigatorName
} from '$lib/campaign/decks/card-identity';
import { SCARLET_KEY_NPC_BEARERS } from '$lib/campaign/campaigns/tsk/bearers';
import { TIME_TRACK_MARKS, timeLettersBySpot } from '$lib/campaign/campaigns/tsk/time-track';
import { resolveTasks } from '$lib/campaign/campaigns/tdc-task';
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
	scenarioResolutionsFromLogs,
	scenarioSequence,
	scenarioSkippedFromLogs,
	scenarioXpFromLogs
} from '$lib/campaign/records/recorded-state';
import { capitalizeFirst, cleanEntryText } from '$lib/campaign/utils/entry-text';
import type { CampaignLogEntry, CampaignRecord, DeckRecord } from '$lib/database/document';
import type { SheetLine, SheetPhoto, SlotValue } from './types';

/** Investigator columns on every sheet. */
const COLUMNS = 4;
/** The campaign-data catalogue of side stories, whose notes a campaign can record. */
const SIDE_STORIES = 'side';

/** The experience a deck had left after its last upgrade, as its ArkhamDB versions recorded it. A deck
 *  that spent more than it earned (a hand adjustment ArkhamDB didn't see) has none left, not less. */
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
		return Math.max(0, json.xp + (json.xp_adjustment ?? 0) - (json.xp_spent ?? 0));
	} catch {
		return null;
	}
}

/** The card standing for a basic weakness not drawn yet. */
const RANDOM_BASIC_WEAKNESS = '01000';
/** Reward cards a scenario grants (Collector): earned, but not story assets or weaknesses. */
const REWARD_CODES = new Set(REWARDS.map((r) => r.code));

/** Story assets and weaknesses the campaign put in the deck: campaign cards in its last version, and
 *  weaknesses its first version didn't have. Reward cards are left out. A deck starts with one basic
 *  weakness (or more, as its first version holds), so a basic weakness drawn for that start, where
 *  the first version had the random one or none, isn't counted as added. */
export function earnedStoryCards(deck: DeckRecord): string[] {
	const versions = parseDeckVersions(deck);
	const firstEntries = versions[0]?.entries ?? [];
	const first = new Set(firstEntries.map(([code]) => code));
	const isBasic = (code: string) => cardByCode(code)?.subtypeCode === 'basicweakness';
	const lastEntries = versions.at(-1)?.entries ?? [];
	// The basic weaknesses the deck started with, and how many of them are still the same card.
	const started = Math.max(
		1,
		firstEntries.filter(([code]) => isBasic(code)).reduce((n, [, count]) => n + count, 0)
	);
	const kept = lastEntries
		.filter(([code]) => code !== RANDOM_BASIC_WEAKNESS && isBasic(code) && first.has(code))
		.reduce((n, [, count]) => n + count, 0);
	let drawnForStart = Math.max(0, started - kept);
	const names: string[] = [];
	for (const [code, count] of lastEntries) {
		const card = cardByCode(code);
		if (!card || REWARD_CODES.has(code) || code === RANDOM_BASIC_WEAKNESS) continue;
		const basic = card.subtypeCode === 'basicweakness';
		const weakness = card.subtypeCode === 'weakness' || basic;
		if (card.encounterSet === undefined && !(weakness && !first.has(code))) continue;
		if (basic && !first.has(code)) {
			const skip = Math.min(drawnForStart, count);
			drawnForStart -= skip;
			if (skip === count) continue;
		}
		if (!names.includes(card.name)) names.push(card.name);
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
	if (TALLY_NOTES.has(entry.key)) {
		const words = capitalizeFirst(cleanEntryText(out.replace(/:?\s*#X#/, '')));
		return n ? { text: words, crossed, tally: n } : { text: words, crossed };
	}
	if (n !== undefined) out = out.replace(/#X#/g, String(n));
	const name = entry.args.find((a) => a.type === 'string' && a.value !== CROSSED_MARK)?.value;
	if (name) {
		// A partner by their roster id (EotE), else a card (an investigator among EotE's survivors).
		const partner = log.db.sections.some(
			(s) => s.type === 'partner' && s.items?.some((it) => it.id === name)
		);
		out = out.replace(
			/#name#/gi,
			partner ? itemLabel(log, name) : (cardByCode(name)?.name ?? name)
		);
	}
	return { text: capitalizeFirst(cleanEntryText(out)), crossed };
}

/** Notes whose count the guide marks as tallies beside the words, not as a number. */
const TALLY_NOTES: ReadonlySet<string> = new Set(['simeon.plan_is_underway_count']);

const RETURN_TO = 'return_to_';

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
	// A Return To plays its own `return_to_…` scenarios; the sheet is the base campaign's, so each also
	// counts as the base scenario it replays.
	for (const s of [...played])
		if (s.startsWith(RETURN_TO)) {
			const base = s.slice(RETURN_TO.length);
			played.add(base);
			played.add(`the_${base}`);
		}
	const meta = log.db.scenarioMeta ?? [];
	const epilogueAt = meta.findIndex((m) => m.type === 'epilogue');
	const main = epilogueAt >= 0 ? meta.slice(0, epilogueAt) : meta;
	// In a Return To's list the base scenarios hold their places as `other`.
	const isStory = (m: { type: string }) => m.type === 'story' || m.type === 'other';
	let furthest = -1;
	main.forEach((m, i) => {
		if (isStory(m) && played.has(m.id)) furthest = i;
	});
	// A linear campaign plays every scenario on the way; a branching one only its interludes.
	const linear = !BRANCHING.has(baseFamilyOf(log));
	for (const m of main.slice(0, Math.max(0, furthest)))
		if ((m.type === 'interlude' || (linear && isStory(m))) && !skipped.has(m.id)) played.add(m.id);

	const epilogue = meta[epilogueAt];
	if (epilogue) {
		const scenarioOf = new Map(log.db.entries.map((e) => [`${e.section}.${e.id}`, e]));
		const recorded = logs.map((l) => scenarioOf.get(l.key)).filter((e) => e !== undefined);
		const finale = [...main].reverse().find(isStory);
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
	logs: readonly CampaignLogEntry[],
	options: {
		/** Paste a photo of each killed or insane investigator instead of writing their name. */
		killedAndInsanePhotos?: boolean;
		/** What Epic Campaign Mode writes, put at the top of the Campaign Notes (`epicLogLines`). */
		epicLines?: readonly string[];
	} = {}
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
	const fallen: SheetPhoto[] = [];
	record.decks.forEach((deck, i) => {
		const name = investigatorName(deck.investigator.investigatorCode);
		const trauma = effectiveTrauma(deck.trauma, deck.investigator);
		if (trauma?.end) {
			killed.push({ text: `${name} (${DECK_END_LABEL[trauma.end]()})` });
			fallen.push({ code: deckFrontCode(deck.investigator), seed: `${record.id}:${deck.id}` });
		}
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
	if (options.killedAndInsanePhotos) {
		if (fallen.length) out.set('killed', { kind: 'photos', photos: fallen });
	} else lines('killed', killed);

	// ─── Scenarios ─────────────────────────────────────────────────────────────
	const sequence = scenarioSequence(log, logs);
	for (const s of playedScenarios(log, logs, sequence)) {
		out.set(`scenario.${s}`, { kind: 'tick' });
		out.set(`scenario.${s}.2`, { kind: 'tick' });
	}
	const family = baseFamilyOf(log);
	if (family === 'dwl') {
		// The sheet prints both orders of the two openers; the order they were played picks the row.
		// A Return To's notes name the base scenarios, which its list doesn't count as played, and its
		// resolutions the `return_to_…` ones, so the order is read from both, as base scenarios.
		const scenarioOf = new Map(log.db.entries.map((e) => [`${e.section}.${e.id}`, e.scenario]));
		const order: string[] = [];
		for (const l of logs) {
			const sc =
				scenarioOf.get(l.key) ?? (l.section === RESERVED.scenarioResolution ? l.key : undefined);
			const base = sc?.startsWith(RETURN_TO) ? sc.slice(RETURN_TO.length) : sc;
			if (base && !order.includes(base)) order.push(base);
		}
		const ea = order.indexOf('extracurricular_activity');
		const hw = order.indexOf('the_house_always_wins');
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
	if (options.epicLines?.length) {
		const notes = out.get(CAMPAIGN_NOTES);
		out.set(CAMPAIGN_NOTES, {
			kind: 'lines',
			lines: [
				...options.epicLines.map((text) => ({ text })),
				...(notes?.kind === 'lines' ? notes.lines : [])
			]
		});
	}
	fillCampaignParts(out, record, log, logs);
	return out;
}

/** Every sheet's Campaign Notes area; it flows on into `.2` where the sheet has one. */
const CAMPAIGN_NOTES = 'section.campaign_notes';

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
	const deckCodes = decks.map((d) => d.investigator.investigatorCode);
	const column = (investigator: string) => {
		const code = campaignInvestigatorOf(investigator, deckCodes);
		return code === null ? -1 : deckCodes.indexOf(code);
	};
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
			const tasks = resolveTasks(log, record.decks, logs);
			decks.forEach((d, i) => {
				const task = tasks.get(canonInvestigator(d.investigator.investigatorCode))?.task;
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
				if (marks.nameCrossed) {
					// A name printed on two lines (James "Cookie" Fredericks) is struck on both.
					out.set(`eoe.partner.${pid}.name`, { kind: 'strike' });
					out.set(`eoe.partner.${pid}.name.2`, { kind: 'strike' });
				}
				// As the guide marks them: "MIA" by a missing character's name, crossed off once they
				// are found, and a checkmark by a Resolute one.
				if (marks.mia || marks.miaCrossed)
					out.set(`eoe.partner.${pid}.mia`, { kind: 'text', text: 'MIA' });
				if (marks.miaCrossed) out.set(`eoe.partner.${pid}.mia.strike`, { kind: 'strike' });
				if (marks.resolute) out.set(`eoe.partner.${pid}.resolute`, { kind: 'tick' });
				if (marks.damage > 0)
					out.set(`eoe.partner.${pid}.damage`, { kind: 'text', text: String(marks.damage) });
				if (marks.horror > 0)
					out.set(`eoe.partner.${pid}.horror`, { kind: 'text', text: String(marks.horror) });
			}
		} else if (section.type === 'glyphs') {
			// A decoded glyph gets its word written under it. The crayon rubbing isn't drawn.
			for (const e of entries) {
				const rune = e.key.slice(section.id.length + 1);
				out.set(`tdc.glyph.${rune}`, { kind: 'text', text: itemLabel(log, rune) });
			}
		} else if (section.type === 'seals') {
			// The seals have no names, so the sheet shows their art, as the editor does (seal1–5 for
			// a–e).
			const images = entries.map((e) => ({
				href: `/campaign/eote/seal${e.key.charCodeAt(e.key.length - 1) - 96}.png`,
				aspect: 101 / 185
			}));
			if (images.length) out.set(`section.${section.id}`, { kind: 'images', images });
		}
	}

	if (family === 'tskc') {
		// A city's tag gets its travel code when the guide's section that writes it was reached.
		const reached = new Set(
			log.db.entries.filter((e) => recorded.has(`${e.section}.${e.id}`)).map((e) => e.scenario)
		);
		const time = firstNumber(entriesInSection(logs, 'time')[0]?.args ?? []) ?? 0;
		const reportRead = (letter: string) =>
			Object.entries(TIME_TRACK_MARKS).some(([spot, l]) => l === letter && time >= Number(spot));
		for (const [city, { code, by = [], note, report, played }] of Object.entries(TSK_CITY_CODES))
			if (
				by.some((s) => reached.has(s)) ||
				(note && recorded.has(note)) ||
				(report && reportRead(report)) ||
				(played && out.has(`scenario.${played}`))
			)
				out.set(`tskc.city.${city}`, { kind: 'text', text: code });

		// Θ, ψ and δ under the spot of Time Passed the guide named.
		for (const [spot, ls] of timeLettersBySpot(logs))
			out.set(`tskc.time.${spot}`, { kind: 'text', text: ls.join(' ') });
	}

	if (family === 'fhv') {
		// The Day / Time card is ticked up to the time it is now, and all through once the finale is
		// played. The log keeps only the time it is now.
		const times = log.db.entries.filter((e) => e.section === 'current_day');
		const now = times.findIndex((e) => recorded.has(`current_day.${e.id}`));
		const upTo = out.has('scenario.fate_of_the_vale') ? times.length - 1 : now;
		for (const e of times.slice(0, upTo + 1)) out.set(`item.current_day.${e.id}`, { kind: 'tick' });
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

/** The Scarlet Keys' map tags the log can tell were written, and what tells: the guide sections (by
 *  their file) that write the code or are read there, a note recorded with it, the status report
 *  that writes it (read once Time Passed reaches its letter), or a scenario only the code leads to.
 *  Romulus and Remus writes 56–Y in the Bermuda Triangle without a note, so only sailing there shows
 *  it. "14–C" is crossed off again after Ruses and Reclamation, but the log doesn't say where that
 *  was played, so it stays. */
const TSK_CITY_CODES: Readonly<
	Record<string, { code: string; by?: string[]; note?: string; report?: string; played?: string }>
> = {
	london: { code: '27–H', by: ['19_ringing_hollow'] },
	kuala_lumpur: { code: '46–Q', by: ['20_blood_sweat_and_tea'] },
	hong_kong: { code: '50–S', by: ['20_blood_sweat_and_tea'] },
	manokwari: { code: '45–P', note: 'campaign_notes.dr_irawan_traveled_to_new_guinea' },
	tunguska: { code: '59–Z', report: 'β' },
	kabul: { code: '14–C', report: 'ζ', by: ['04a_ruses_and_reclamations_kabul'] },
	quito: { code: '14–C', report: 'ζ', by: ['04b_ruses_and_reclamations_quito'] },
	san_juan: { code: '14–C', report: 'ζ', by: ['04c_ruses_and_reclamations_san_juan'] },
	reykjavik: { code: '14–C', report: 'ζ', by: ['04d_ruses_and_reclamations_reykjavik'] },
	bermuda_triangle: { code: '56–Y', played: 'without_a_trace' }
};
