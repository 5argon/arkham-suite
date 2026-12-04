#!/usr/bin/env node
/**
 * Brings ArkhamCards campaigns that arkham.life has no campaign-data for (fan-made ones) across as
 * unspecified campaigns: the decks and who played them, the dates and whether every scenario was
 * played, but no campaign log. Each is written as a `.ahlifecam` to import into a Database.
 *
 * People follow the same rules and `convert-people.json` as `convert.mjs`, so the participants'
 * uids match a Database converted from the same export.
 *
 * Usage:
 *   node unspecified.mjs [--export <arkhamcards-cloud-*.json>] [--campaign <cycle code>]…
 *     [--arkhamcards <clone>] [--out <dir>]
 *
 * Without `--campaign`, every fan-made campaign (ArkhamCards' `z…` cycle codes) life has no
 * campaign-data for.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import * as life from './engine/dist/life.mjs';
import { campaignCodes } from './lib/codes.mjs';
import { convertPeople, peopleIndex } from './lib/people.mjs';
import { readPeopleConfig } from './lib/people-config.mjs';
import { loadGuideData, loadInvestigators, replayCampaign } from './lib/replay.mjs';

const { values } = parseArgs({
	options: {
		export: { type: 'string' },
		campaign: { type: 'string', multiple: true },
		arkhamcards: { type: 'string', default: join(homedir(), 'Documents', 'ArkhamCards') },
		out: { type: 'string' }
	}
});
const base = process.env.INIT_CWD ?? process.cwd();

async function newestExport() {
	const dir = join(homedir(), 'Documents', 'arkhamcards-exports');
	const names = (await readdir(dir)).filter((n) => /^arkhamcards-cloud-.*\.json$/.test(n)).sort();
	if (!names.length) throw new Error(`No arkhamcards-cloud-*.json in ${dir}; pass --export.`);
	return join(dir, names.at(-1));
}

const exportPath = values.export ? resolve(base, values.export) : await newestExport();
const exportDir = dirname(exportPath);
const outDir = values.out ? resolve(base, values.out) : exportDir;
const exported = JSON.parse(await readFile(exportPath, 'utf8'));
const records = new Map(exported.campaigns.map((r) => [r.campaign.id, r]));
const clone = resolve(base, values.arkhamcards);
const guideData = loadGuideData(clone);
const investigators = loadInvestigators(clone);
const ownerAccount = exported.userId;

const config = readPeopleConfig(join(exportDir, 'convert-people.json'));
if (!config?.owner?.uid) {
	throw new Error('No convert-people.json with an owner uid next to the export; run convert.mjs first.');
}

// The roster the people rules resolve accounts against: the owner and every known player, with the
// uids `convert.mjs` gave them.
const { accounts, detachedPlayers } = peopleIndex(exported.campaigns, ownerAccount);
const mostPlayed = (account) =>
	Object.entries(account?.investigators ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0];
const doc = life.createEmptyDatabase({
	name: config.owner.name,
	iconCardCode: mostPlayed(accounts.get(ownerAccount))
});
doc.owner.uid = config.owner.uid;
for (const [id, known] of Object.entries(config.players)) {
	doc.players.push({ uid: known.uid, name: known.name, iconCardCode: mostPlayed(accounts.get(id)) ?? '01001' });
}
for (const player of config.withoutTheApp ?? []) {
	if (!player.uid) continue;
	const icon = player.plays?.[0]?.investigators?.[0] ?? '01001';
	doc.players.push({ uid: player.uid, name: player.name, iconCardCode: icon });
}
const roster = new Map([doc.owner, ...doc.players].map((p) => [p.uid, p]));
function uidOfAccount(account) {
	if (account === ownerAccount) return doc.owner.uid;
	const uid = config.players[account]?.uid;
	return uid && roster.has(uid) ? uid : doc.owner.uid;
}

const ms = (iso) => (iso ? Date.parse(iso) : null);
const isEpilogue = (id) => /epilogue/.test(id);
const isFinished = (replay) =>
	!replay.scenarios.some((s) => (s.type === 'playable' || s.type === 'started') && !isEpilogue(s.id));
const safeName = (title) => title.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'campaign';

const wanted = new Set(values.campaign ?? []);
let written = 0;
for (const record of exported.campaigns) {
	const c = record.campaign;
	const fanMade = /^z/.test(c.cycleCode) && !campaignCodes(c.cycleCode, life.getCampaignLog);
	if (wanted.size ? !wanted.has(c.cycleCode) : !fanMade) continue;
	const replay = replayCampaign(record, records, guideData, investigators);
	if (replay.skipped || replay.error) {
		console.log(`${c.name}: skipped, ${replay.skipped ?? replay.error}`);
		continue;
	}
	const people = convertPeople(record, replay, {
		ownerAccount,
		uidOfAccount,
		investigatorFromAhdbDeck: life.investigatorFromAhdbDeck,
		detachedPlayers
	});
	const inputTimes = (record.dates?.inputs ?? []).map((i) => ms(i.created_at)).filter((t) => t);
	const startCandidates = [ms(record.dates?.campaignCreatedAt), ...inputTimes].filter((t) => t);
	const finished = isFinished(replay);
	const title = c.name?.trim() || c.cycleCode;
	const created = life.createCampaign(doc, {
		campaignCode: '',
		title,
		difficulty: c.difficulty ?? replay.log.campaignData?.difficulty ?? 'standard'
	});
	Object.assign(created, {
		id: c.uuid,
		playerCount: people.playerCount,
		multiHanded: people.multiHanded || undefined,
		draft: !finished,
		startDate: startCandidates.length ? Math.min(...startCandidates) : null,
		finishDate: finished && inputTimes.length ? Math.max(...inputTimes) : null,
		createdAt: ms(record.dates?.campaignCreatedAt) ?? created.createdAt,
		updatedAt: ms(c.updated_at) ?? created.updatedAt,
		participants: [doc.owner.uid, ...people.accounts.map(uidOfAccount)]
			.filter((uid, i, all) => all.indexOf(uid) === i && roster.has(uid))
			.map((uid) => {
				const p = roster.get(uid);
				return { uid: p.uid, name: p.name, iconCardCode: p.iconCardCode };
			}),
		decks: people.decks,
		logs: []
	});
	if (!created.multiHanded) delete created.multiHanded;

	const share = life.serializeCampaignShare(life.toPlainDocument(doc), created.id);
	const outPath = join(outDir, `${safeName(title)}.ahlifecam`);
	await writeFile(outPath, share);
	written++;
	const who = created.participants.map((p) => p.name).join(', ');
	console.log(
		`${title} (${c.cycleCode}): ${created.decks.length} decks, ${who}; ${finished ? 'finished' : 'draft'} → ${outPath}`
	);
}
if (!written) console.log('Nothing to write.');
