#!/usr/bin/env node
/**
 * Fills in the decks of investigators whose deck was detached from its ArkhamCards campaign.
 *
 * ArkhamCards keeps nothing of a detached deck, but the campaign guide's upgrade and save steps still
 * name its ArkhamDB ids. Each recorded deck without versions, of a campaign in the export, gets the
 * whole upgrade chain those ids belong to, fetched from ArkhamDB's public decks the way life's own
 * import fetches it. A deck that was deleted or isn't shared is listed and left as it is. Nothing
 * else in the Database changes.
 *
 * Usage:
 *   node detached.mjs <saved .ahlifedb> [--export <arkhamcards-cloud-*.json>] [--out <dir>]
 *
 * Answers are kept in `arkhamdb-decks.json` next to the export, so running again on a newer save
 * asks ArkhamDB only for what is missing.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { parseArgs } from 'node:util';

import { service } from '@5argon/arkham-kohaku';
import * as life from './engine/dist/life.mjs';

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: { export: { type: 'string' }, out: { type: 'string' } }
});
const base = process.env.INIT_CWD ?? process.cwd();
if (!positionals[0]) throw new Error('Usage: node detached.mjs <saved .ahlifedb>');
const savePath = resolve(base, positionals[0]);

async function newestExport() {
	const dir = join(homedir(), 'Documents', 'arkhamcards-exports');
	const names = (await readdir(dir)).filter((n) => /^arkhamcards-cloud-.*\.json$/.test(n)).sort();
	if (!names.length) throw new Error(`No arkhamcards-cloud-*.json in ${dir}; pass --export.`);
	return join(dir, names.at(-1));
}
const exportPath = values.export ? resolve(base, values.export) : await newestExport();
const exported = JSON.parse(await readFile(exportPath, 'utf8'));
const bytes = await readFile(savePath);
const doc = JSON.parse(bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes).toString('utf8') : bytes.toString('utf8'));

// ─── Fetching ────────────────────────────────────────────────────────────────

const cachePath = join(dirname(exportPath), 'arkhamdb-decks.json');
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
let asked = 0;

/** `fetch` for JSON, remembering good answers and leaving a pause between requests. */
async function cachedFetch(url) {
	if (!(url in cache)) {
		await new Promise((done) => setTimeout(done, 400));
		asked++;
		const response = await fetch(url).catch(() => {
			throw new Error('no connection, run again');
		});
		// ArkhamDB sends a private deck and a deleted one alike to its sign-in page.
		if (new URL(response.url).pathname === '/login') throw new Error('not shared, or deleted');
		if (!response.ok) throw new Error(`ArkhamDB answered ${response.status}`);
		cache[url] = await response.json();
		writeFileSync(cachePath, JSON.stringify(cache));
	}
	return { ok: true, json: async () => structuredClone(cache[url]) };
}

async function chainOf(id) {
	const chain = service.linearizeLinkedAhdbDeck(await service.fetchDeckRecursive(cachedFetch, id));
	for (const deck of chain) {
		if (Array.isArray(deck.sideSlots)) deck.sideSlots = {};
		if (Array.isArray(deck.ignoreDeckLimitSlots)) deck.ignoreDeckLimitSlots = {};
		if (/hidden_slots/.test(deck.meta ?? '')) throw new Error('has arkham.build hidden slots; import it in life instead');
	}
	return chain;
}

// ─── Matching ────────────────────────────────────────────────────────────────

const byUuid = new Map(exported.campaigns.map((r) => [r.campaign.uuid, r]));
const byId = new Map(exported.campaigns.map((r) => [String(r.campaign.id), r]));
function exportOf(campaign, deck) {
	const id = /^arkhamcards-investigator-(\d+)-/.exec(deck.id)?.[1];
	return (id && byId.get(id)) || byUuid.get(campaign.id);
}

/** The ArkhamDB ids the guide's steps name for an investigator, oldest first. */
function stepIds(record, code) {
	const ids = new Set();
	for (const input of record?.guide?.guide_inputs ?? []) {
		const deckId = input.payload?.deckId;
		if (deckId && !deckId.local && deckId.id && input.step?.endsWith(`#${code}`)) ids.add(deckId.id);
	}
	return [...ids].sort((a, b) => a - b);
}

const names = new Map([doc.owner, ...doc.players].map((p) => [p.uid, p.name]));
const day = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : '?');
const usedBy = new Map();
for (const c of doc.campaigns) {
	for (const d of c.decks ?? []) {
		for (const v of d.versions) usedBy.set(JSON.parse(v.ahdbJson).id, `${c.title} (recorded)`);
	}
}

const filled = [];
const left = [];
for (const campaign of doc.campaigns) {
	for (const deck of campaign.decks ?? []) {
		if (deck.versions.length) continue;
		const code = deck.investigator.investigatorCode;
		const label = `${names.get(deck.ownerUid) ?? 'no owner'} | ${campaign.title} | ${code}`;
		const ids = stepIds(exportOf(campaign, deck), code);
		if (!ids.length) {
			left.push(`${label} | no ArkhamDB id in the export`);
			continue;
		}
		const chains = [];
		const errors = [];
		const seen = new Set();
		for (const id of ids) {
			if (seen.has(id)) continue;
			try {
				const chain = await chainOf(id);
				for (const version of chain) seen.add(version.id);
				chains.push({ chain, steps: ids.filter((i) => chain.some((v) => v.id === i)).length });
			} catch (error) {
				errors.push(`${id}: ${error.message}`);
			}
		}
		chains.sort((a, b) => b.steps - a.steps || b.chain.length - a.chain.length);
		const best = chains[0];
		if (!best) {
			left.push(`${label} | ${errors.length} of ${ids.length} ids failed, first ${errors[0]}`);
			continue;
		}
		const { chain } = best;
		const notes = [];
		if (best.steps < ids.length) notes.push(`${best.steps} of ${ids.length} step ids in this chain`);
		if (errors.length) notes.push(`failed ${errors.join('; ')}`);
		if (chains.length > 1) notes.push(`other chains: ${chains.slice(1).map((c) => `${c.chain.length} versions, ${c.steps} ids, ${c.chain[0].investigator_code}`).join('; ')}`);
		const front = chain[0].investigator_code;
		if (front !== code) notes.push(`deck's investigator is ${front}`);
		const other = chain.map((v) => usedBy.get(v.id)).find(Boolean);
		if (other) notes.push(`versions also in ${other}`);
		for (const version of chain) usedBy.set(version.id, campaign.title);
		const first = Date.parse(chain[0].date_creation);
		const last = Date.parse(chain.at(-1).date_creation);
		const span = `${day(first)} to ${day(last)}, campaign ${day(campaign.startDate)} to ${day(campaign.finishDate)}`;
		const DAY = 86_400_000;
		if (campaign.finishDate && last > campaign.finishDate + 14 * DAY) notes.push('LATER than the campaign');
		if (campaign.startDate && first < campaign.startDate - 60 * DAY) notes.push('EARLIER than the campaign');
		deck.investigator = life.investigatorFromAhdbDeck(chain[0]);
		deck.versions = chain.map((version, i) => ({ sequenceIndex: i, ahdbJson: JSON.stringify(version) }));
		campaign.updatedAt = Date.now();
		filled.push(`${label} | ${chain.at(-1).name} | ${chain.length} versions (${ids.length} ids) | ${span}${notes.length ? ` | ${notes.join(' | ')}` : ''}`);
	}
}

console.log(`Filled ${filled.length}:\n${filled.map((l) => `  ${l}`).join('\n')}`);
console.log(`\nLeft without a deck ${left.length}:\n${left.map((l) => `  ${l}`).join('\n')}`);
console.log(`\n${asked} requests.`);

const outPath = join(
	values.out ? resolve(base, values.out) : dirname(savePath),
	`${basename(savePath).replace(/\.(ahlifedb|json)$/, '')}-decks-filled.ahlifedb`
);
doc.updatedAt = Date.now();
await writeFile(outPath, gzipSync(JSON.stringify(life.toPlainDocument(doc), null, 2)));
console.log(outPath);
