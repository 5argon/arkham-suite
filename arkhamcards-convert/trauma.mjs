#!/usr/bin/env node
/**
 * Brings each investigator's trauma, death and insanity from ArkhamCards onto their deck in a saved
 * Database.
 *
 * ArkhamCards keeps no trauma on a deck. A guided campaign's trauma, and the killed or insane a
 * resolution gives, are worked out by replaying the guide's steps; an unguided campaign stores them.
 * Either way they belong to an investigator at the end of the campaign. Its rule decides killed and
 * insane: marked so by the guide, or trauma reaching the investigator's health or sanity (7 with Body
 * of a Yithian). Each record of the save matches its ArkhamCards campaign by id, and each deck the
 * investigator's code, else their name when one deck of the campaign has it (a record may hold the
 * Chapter 2 printing where ArkhamCards names the first). Partners (The Edge of the Earth) have trauma
 * too but no deck, and are left out. A deck that already has trauma recorded keeps it. Nothing else in the
 * Database changes.
 *
 * arkham.life works out killed and insane from trauma the same way, against the deck's own printing,
 * so an end is recorded only where that wouldn't reach ArkhamCards' verdict: a resolution's flag, Body
 * of a Yithian, or a printing with other health or sanity. Then lowering the trauma in arkham.life
 * brings them back as it does in ArkhamCards.
 *
 * Usage:
 *   node trauma.mjs <saved .ahlifedb> [--export <arkhamcards-cloud-*.json>] [--arkhamcards <clone>]
 *     [--out <dir>]
 *
 * The new file is written next to the one given (or into --out) with "-trauma" added to its name.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { parseArgs } from "node:util";

import {
  loadGuideData,
  loadInvestigators,
  replayCampaign,
} from "./lib/replay.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    export: { type: "string" },
    arkhamcards: {
      type: "string",
      default: join(homedir(), "Documents", "ArkhamCards"),
    },
    out: { type: "string" },
  },
});
const base = process.env.INIT_CWD ?? process.cwd();
if (!positionals[0])
  throw new Error("Usage: node trauma.mjs <saved .ahlifedb>");
const savePath = resolve(base, positionals[0]);

async function newestExport() {
  const dir = join(homedir(), "Documents", "arkhamcards-exports");
  const names = (await readdir(dir))
    .filter((n) => /^arkhamcards-cloud-.*\.json$/.test(n))
    .sort();
  if (!names.length)
    throw new Error(`No arkhamcards-cloud-*.json in ${dir}; pass --export.`);
  return join(dir, names.at(-1));
}

const exportPath = values.export
  ? resolve(base, values.export)
  : await newestExport();
const exported = JSON.parse(await readFile(exportPath, "utf8"));
const records = new Map(exported.campaigns.map((r) => [r.campaign.id, r]));
const clone = resolve(base, values.arkhamcards);
const data = loadGuideData(clone);
const investigators = loadInvestigators(clone);

const doc = JSON.parse(gunzipSync(await readFile(savePath)).toString("utf8"));

/** Each investigator's trauma data at the end of an ArkhamCards campaign, by investigator code. */
function finalInvestigatorData(record) {
  if (!record.campaign.guided) return record.campaign.investigator_data ?? {};
  const replay = replayCampaign(record, records, data, investigators);
  if (!replay.log) throw new Error(replay.error ?? replay.skipped ?? "no log");
  return replay.log.campaignData?.investigatorData ?? {};
}

/** ArkhamCards' verdict on an investigator's trauma, or null when there is nothing to record. */
function traumaOf(code, trauma) {
  const card = investigators[code];
  const physical = Math.max(0, trauma?.physical ?? 0);
  const mental = Math.max(0, trauma?.mental ?? 0);
  const killed = card ? card.killed(trauma) : !!trauma?.killed;
  const insane = card ? card.insane(trauma) : !!trauma?.insane;
  const end = killed ? "killed" : insane ? "insane" : undefined;
  if (!physical && !mental && !end) return null;
  return { physical, mental, end, bothEnds: killed && insane };
}

/** The end arkham.life works out from trauma alone for a deck's printing (`impliedEnd`). */
function lifeImpliedEnd(deck, physical, mental) {
  const card =
    investigators[
      deck.investigator.alternateFrontCode || deck.investigator.investigatorCode
    ];
  if (card?.health && physical >= card.health) return "killed";
  if (card?.sanity && mental >= card.sanity) return "insane";
  return undefined;
}

const byUuid = new Map(exported.campaigns.map((r) => [r.campaign.uuid, r]));
const report = {
  campaigns: 0,
  decksFilled: 0,
  killed: 0,
  insane: 0,
  killedAndInsane: [],
  byName: [],
  keptByHand: [],
  endRecorded: 0,
  endWorkedOut: 0,
  shownDeadButAlive: [],
  partnersSkipped: 0,
  noDeck: [],
  failed: [],
};

for (const record of doc.campaigns) {
  const ac = byUuid.get(record.id);
  if (!ac) continue;
  let investigatorData;
  try {
    investigatorData = finalInvestigatorData(ac);
  } catch (e) {
    report.failed.push(`${record.title}: ${e.message}`);
    continue;
  }
  report.campaigns++;
  for (const [code, trauma] of Object.entries(investigatorData)) {
    const verdict = traumaOf(code, trauma);
    if (!verdict) continue;
    if (!investigators[code]) {
      report.partnersSkipped++;
      continue;
    }
    const { bothEnds, physical, mental, end } = verdict;
    const name = investigators[code].real_name;
    let decks = record.decks.filter((d) =>
      [
        d.investigator.investigatorCode,
        d.investigator.alternateFrontCode,
      ].includes(code),
    );
    if (!decks.length) {
      const named = record.decks.filter(
        (d) =>
          investigators[d.investigator.investigatorCode]?.real_name === name,
      );
      if (named.length === 1) {
        decks = named;
        report.byName.push(
          `${record.title}: ${name} (${code} → ${named[0].investigator.investigatorCode})`,
        );
      }
    }
    if (!decks.length) {
      report.noDeck.push(`${record.title}: ${name} (${code})`);
      continue;
    }
    for (const deck of decks) {
      if (deck.trauma) {
        report.keptByHand.push(`${record.title}: ${name}`);
        continue;
      }
      const implied = lifeImpliedEnd(deck, physical, mental);
      // Recorded only where arkham.life wouldn't work it out from the trauma.
      const recordEnd = end && end !== implied;
      deck.trauma = {
        ...(physical ? { physical } : {}),
        ...(mental ? { mental } : {}),
        ...(recordEnd ? { end } : {}),
      };
      report.decksFilled++;
      if (end === "killed") report.killed++;
      if (end === "insane") report.insane++;
      if (end) report[recordEnd ? "endRecorded" : "endWorkedOut"]++;
      if (!end && implied)
        report.shownDeadButAlive.push(
          `${record.title}: ${name} (${physical}/${mental})`,
        );
      if (bothEnds) report.killedAndInsane.push(`${record.title}: ${name}`);
    }
  }
}

doc.updatedAt = Date.now();
const outDir = values.out ? resolve(base, values.out) : dirname(savePath);
const outPath = join(
  outDir,
  basename(savePath).replace(/\.ahlifedb$/, "") + "-trauma.ahlifedb",
);
await writeFile(outPath, gzipSync(JSON.stringify(doc, null, 2)));
console.log(JSON.stringify(report, null, 2));
console.log(`Wrote ${outPath}`);
