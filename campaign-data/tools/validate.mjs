#!/usr/bin/env node
// Validates final `<code>-db.json` + `<code>-en.json` for internal consistency and
// completeness against the deterministic draft.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATA_DIR, codesFromArgs, exists, readJson } from './lib.mjs';

// Valid kohaku Scenario codes (parsed from the enum) for achievement.scenario ties.
const SCENARIO_TS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../kohaku/src/type/game/scenario.ts'
);
const SCENARIO_CODES = (() => {
  try {
    const src = fs.readFileSync(SCENARIO_TS, 'utf8');
    const enumBody = src.slice(src.indexOf('export enum Scenario'), src.indexOf('export interface'));
    return new Set([...enumBody.matchAll(/= '([a-z0-9_]+)'/g)].map((m) => m[1]));
  } catch {
    return null; // kohaku not available — skip the check
  }
})();

const SECTION_TYPES = new Set([
  'notes', 'count', 'cards', 'investigatorCount', 'investigatorChecklist',
  'checklist', 'partner', 'relationship', 'supplies', 'scarletKeys', 'glyphs',
  'seals', 'calendar', 'header',
]);
const ENTRY_KINDS = new Set(['note', 'count', 'cards', 'investigatorCount', 'text', 'task']);

function validate(code) {
  const errs = [];
  const warns = [];
  const dbPath = path.join(DATA_DIR, `${code}-db.json`);
  const enPath = path.join(DATA_DIR, `${code}-en.json`);
  if (!exists(dbPath) || !exists(enPath)) {
    errs.push('missing final files');
    return { code, errs, warns };
  }
  const db = readJson(dbPath);
  const en = readJson(enPath);
  const draftDb = readJson(path.join(DATA_DIR, `${code}-db.draft.json`));

  // structural
  if (db.code !== code) errs.push(`db.code ${db.code} != ${code}`);
  if (en.code !== code) errs.push(`en.code ${en.code} != ${code}`);
  const sectionIds = new Set(db.sections.map((s) => s.id));
  for (const s of db.sections) {
    if (!SECTION_TYPES.has(s.type)) errs.push(`bad section type ${s.id}:${s.type}`);
    if (!(s.id in en.sections)) warns.push(`section ${s.id} has no en title`);
  }
  for (const e of db.entries) {
    if (!ENTRY_KINDS.has(e.kind)) errs.push(`bad entry kind ${e.section}.${e.id}:${e.kind}`);
    if (!sectionIds.has(e.section)) errs.push(`entry ${e.id} -> unknown section ${e.section}`);
    const key = `${e.section}.${e.id}`;
    const hidden = e.hidden || db.sections.find((s) => s.id === e.section)?.hidden;
    if (!hidden && !(key in en.entries)) errs.push(`entry ${key} has no en text`);
  }
  // en entries must map back to a db entry
  const dbKeys = new Set(db.entries.map((e) => `${e.section}.${e.id}`));
  for (const key of Object.keys(en.entries)) {
    if (!dbKeys.has(key)) errs.push(`en entry ${key} has no db entry`);
  }
  // achievements parity + inference validity
  // `bucket` = where unknown-key problems go. `infer` rules feed errs (fatal);
  // `requires` prerequisites feed warns, since a cross-campaign rule (e.g. the
  // 8-part `reunited`) may legitimately reference keys outside this campaign.
  const checkInfer = (inf, aid, bucket = errs) => {
    if (!inf || typeof inf !== 'object') return;
    if (inf.type === 'log' || inf.type === 'logAbsent') {
      if (!(inf.key in en.entries)) bucket.push(`infer ${aid}: unknown log key "${inf.key}"`);
    } else if (inf.type === 'logCount') {
      const isSection = db.sections.some((s) => s.id === inf.key);
      if (!isSection && !(inf.key in en.entries)) bucket.push(`infer ${aid}: unknown count key "${inf.key}"`);
    } else if (inf.type === 'sectionHas' || inf.type === 'sectionCount' || inf.type === 'partnerStatus') {
      if (!db.sections.some((s) => s.id === inf.section)) bucket.push(`infer ${aid}: unknown section "${inf.section}"`);
      if (inf.type === 'sectionCount' && inf.items) {
        const sec = db.sections.find((s) => s.id === inf.section);
        const known = new Set([...(sec?.items ?? []).map((i) => i.id), ...db.entries.filter((e) => e.section === inf.section).map((e) => e.id)]);
        for (const it of inf.items) if (!known.has(it)) bucket.push(`infer ${aid}: unknown item "${it}" in ${inf.section}`);
      }
    } else if (inf.type === 'scenarioChoice') {
      const sm = (db.scenarioMeta || []).find((m) => m.id === inf.scenario);
      if (!sm || !(sm.choices || []).some((c) => c.id === inf.choice))
        bucket.push(`infer ${aid}: unknown scenarioChoice "${inf.scenario}.${inf.choice}"`);
    } else if (inf.type === 'won') {
      // Read from the ending.
    } else if (inf.type === 'resolution') {
      const sm = (db.scenarioMeta || []).find((m) => m.id === inf.scenario);
      if (!sm) bucket.push(`infer ${aid}: unknown scenario "${inf.scenario}"`);
      else
        for (const r of [inf.is ?? []].flat())
          if (!(sm.resolutions || []).includes(r)) bucket.push(`infer ${aid}: ${inf.scenario} has no resolution "${r}"`);
    } else if (inf.type === 'partySize') {
      if (inf.min === undefined && inf.max === undefined) bucket.push(`infer ${aid}: partySize without a range`);
    } else if (inf.type === 'investigatorCampaigns') {
      if (!(inf.min > 0)) bucket.push(`infer ${aid}: investigatorCampaigns without min`);
    } else if (inf.type === 'deckHas' || inf.type === 'storyCard' || inf.type === 'investigator') {
      if (!Array.isArray(inf.cards) || !inf.cards.length) bucket.push(`infer ${aid}: ${inf.type} without cards`);
    } else if (inf.type === 'allOf' || inf.type === 'anyOf' || inf.type === 'countOf') {
      (inf.of || []).forEach((s) => checkInfer(s, aid, bucket));
    } else if (!['difficulty', 'ultimatums', 'chaosToken'].includes(inf.type)) {
      bucket.push(`infer ${aid}: unknown type "${inf.type}"`);
    }
  };
  // Story cards: each with codes, its scenarios known to the log, its log keys known to the log.
  const scenarioIds = new Set([...(db.scenarios || []), ...(db.scenarioMeta || []).map((m) => m.id)]);
  const seenCodes = new Set();
  for (const [i, sc] of (db.storyCards || []).entries()) {
    if (!Array.isArray(sc.codes) || !sc.codes.length) errs.push(`storyCards[${i}] has no codes`);
    for (const c of sc.codes || []) {
      if (seenCodes.has(c)) errs.push(`storyCards: ${c} listed twice`);
      seenCodes.add(c);
    }
    for (const s of sc.scenarios || []) if (!scenarioIds.has(s)) errs.push(`storyCards ${sc.codes}: unknown scenario "${s}"`);
    for (const k of sc.log || []) if (!(k in en.entries)) errs.push(`storyCards ${sc.codes}: unknown log key "${k}"`);
    for (const c of Array.isArray(sc.canLeave) ? sc.canLeave : []) if (!exists(path.join(DATA_DIR, `${c}-db.json`))) errs.push(`storyCards ${sc.codes}: canLeave names unknown campaign "${c}"`);
  }
  const dbAch = new Set(db.achievements.map((a) => a.id));
  for (const a of db.achievements) {
    if (!(a.id in en.achievements)) errs.push(`achievement ${a.id} has no en`);
    if (a.type === 'list' && (!a.items || !a.items.length)) warns.push(`list achievement ${a.id} has no items`);
    // A box per item only helps when the boxes stay ticked from one playthrough to the next.
    if (a.type === 'list' && !a.acrossCampaigns) errs.push(`list achievement ${a.id} is not acrossCampaigns`);
    if (!a.family) warns.push(`achievement ${a.id} has no family`);
    if (a.infer) checkInfer(a.infer, a.id);
    if (a.itemInfer) {
      for (const [itemId, ii] of Object.entries(a.itemInfer)) {
        checkInfer(ii, `${a.id}.${itemId}`);
        if (a.items && !a.items.includes(itemId)) errs.push(`itemInfer ${a.id}.${itemId} not in items[]`);
      }
    }
    if (a.itemsByHand && !a.itemInfer) errs.push(`achievement ${a.id}: itemsByHand without itemInfer`);
    if (a.requires) checkInfer(a.requires, `${a.id} (requires)`, warns);
    if (a.impliedBy) {
      checkInfer(a.impliedBy, `${a.id} (impliedBy)`);
      if (a.infer || a.itemInfer || a.lifeInfer) errs.push(`achievement ${a.id}: impliedBy beside an inference`);
    }
    if (a.scenario && SCENARIO_CODES && !SCENARIO_CODES.has(a.scenario))
      errs.push(`achievement ${a.id}: unknown scenario code "${a.scenario}"`);
  }
  for (const id of Object.keys(en.achievements)) {
    if (!dbAch.has(id)) errs.push(`en achievement ${id} has no db`);
  }

  // special interactions: id has en title+text, scenario resolves, match valid
  const siScenarioIds = new Set([
    ...db.entries.map((e) => e.scenario),
    ...(db.scenarioMeta || []).map((m) => m.id),
  ]);
  const enSi = en.specialInteractions || {};
  const dbSiIds = new Set();
  for (const s of db.specialInteractions || []) {
    dbSiIds.add(s.id);
    if (!s.scenario || !siScenarioIds.has(s.scenario))
      errs.push(`specialInteraction ${s.id}: unknown scenario "${s.scenario}"`);
    if (!s.match || !['code', 'trait', 'faction'].includes(s.match.kind))
      errs.push(`specialInteraction ${s.id}: bad match`);
    if (!['any', 'each'].includes(s.scope)) errs.push(`specialInteraction ${s.id}: bad scope "${s.scope}"`);
    if (s.infer) checkInfer(s.infer, `specialInteraction ${s.id}`);
    const e = enSi[s.id];
    if (!e || !e.text) errs.push(`specialInteraction ${s.id} has no en text`);
  }
  for (const id of Object.keys(enSi)) {
    if (!dbSiIds.has(id)) errs.push(`en specialInteraction ${id} has no db`);
  }

  // validators: each references real entries/sections and is a set of ≥2
  for (const v of db.validators || []) {
    if (v.type === 'disjointSections') {
      if (!Array.isArray(v.sections) || v.sections.length < 2)
        errs.push(`disjointSections validator needs >=2 sections`);
      for (const sec of v.sections || []) {
        if (!sectionIds.has(sec)) errs.push(`validator references unknown section "${sec}"`);
      }
    } else {
      if (!Array.isArray(v.entries) || v.entries.length < 2) errs.push(`validator has <2 entries`);
      for (const key of v.entries || []) {
        if (!(key in en.entries)) errs.push(`validator references unknown entry "${key}"`);
      }
    }
  }

  // standaloneSetup: a bag for each difficulty; each choice of the Standalone Mode Instructions has
  // options or a number, unique
  // ids, and English words for itself and every option.
  const choiceLabels = new Set();
  for (const sm of db.scenarioMeta ?? []) {
    const setup = sm.standaloneSetup;
    if (!setup) continue;
    for (const d of setup.difficulties)
      if (!setup.chaosBag?.[d]) errs.push(`standaloneSetup ${sm.id}: no bag for ${d}`);
    const ids = new Set();
    for (const c of setup.choices ?? []) {
      const where = `standaloneSetup ${sm.id}.${c.id}`;
      if (ids.has(c.id)) errs.push(`${where}: duplicate choice id`);
      ids.add(c.id);
      if (!c.options?.length === !c.number) errs.push(`${where}: needs options or a number, not both`);
      const text = en.standaloneChoices?.[`${sm.id}.${c.id}`];
      choiceLabels.add(`${sm.id}.${c.id}`);
      if (!text?.label) errs.push(`${where}: no en label`);
      const optionIds = new Set();
      for (const o of c.options ?? []) {
        if (optionIds.has(o.id)) errs.push(`${where}: duplicate option ${o.id}`);
        optionIds.add(o.id);
        if (!text?.options?.[o.id]) errs.push(`${where}.${o.id}: no en label`);
        for (const d of Object.keys(o.chaosBag ?? {}))
          if (!setup.difficulties.includes(d)) errs.push(`${where}.${o.id}: bag for ${d}, not offered`);
      }
    }
  }
  for (const key of Object.keys(en.standaloneChoices ?? {}))
    if (!choiceLabels.has(key)) errs.push(`en standaloneChoices ${key} has no choice`);
  // standaloneSetup.scores: unique ids, each labelled, and the instructions' goal sentence with them.
  const scoreLabels = new Set();
  for (const sm of db.scenarioMeta ?? []) {
    const scores = sm.standaloneSetup?.scores ?? [];
    const ids = new Set();
    for (const s of scores) {
      if (ids.has(s.id)) errs.push(`standaloneSetup ${sm.id}: duplicate score ${s.id}`);
      ids.add(s.id);
      scoreLabels.add(`${sm.id}.${s.id}`);
      if (!en.standaloneScores?.[`${sm.id}.${s.id}`]) errs.push(`standaloneSetup ${sm.id}.${s.id}: no en label`);
    }
    if (scores.length && !en.standaloneGoals?.[sm.id]) errs.push(`standaloneSetup ${sm.id}: scores without an en goal`);
  }
  for (const key of Object.keys(en.standaloneScores ?? {}))
    if (!scoreLabels.has(key)) errs.push(`en standaloneScores ${key} has no score`);
  // standaloneInstructions: a known scenario, an intro and items each; instructions per version name
  // a version.
  for (const [scenario, sets] of Object.entries(en.standaloneInstructions ?? {})) {
    const sm = (db.scenarioMeta ?? []).find((m) => m.id === scenario);
    if (!sm) errs.push(`en standaloneInstructions ${scenario}: no such scenario`);
    const versions = new Set(
      (sm?.standaloneSetup?.choices ?? []).find((c) => c.id === 'version')?.options?.map((o) => o.id) ?? []
    );
    for (const set of sets) {
      if (!set.intro || !set.items?.length) errs.push(`en standaloneInstructions ${scenario}: empty`);
      if (sets.length > 1 && !versions.has(set.version))
        errs.push(`en standaloneInstructions ${scenario}: without a known version (${set.version})`);
      for (const item of set.items ?? [])
        if (!item.text && !item.items?.length) errs.push(`en standaloneInstructions ${scenario}: empty item`);
    }
  }

  // resolutionNotes: keys must be first-choice resolutions of the same scenario.
  for (const sm of db.scenarioMeta ?? []) {
    if (!sm.resolutionNotes) continue;
    const resSet = new Set(sm.resolutions ?? []);
    for (const [resId, notes] of Object.entries(sm.resolutionNotes)) {
      if (!resSet.has(resId)) errs.push(`resolutionNotes ${sm.id}.${resId} not in resolutions[]`);
      if (!notes.always?.length && !notes.possible?.length)
        errs.push(`resolutionNotes ${sm.id}.${resId} is empty`);
    }
  }
  // resolutionEffects: keys must be first-choice resolutions of the same
  // scenario; each trauma entry must mark killed and/or insane plus a target.
  for (const sm of db.scenarioMeta || []) {
    if (!sm.resolutionEffects) continue;
    const resSet = new Set(sm.resolutions || []);
    for (const [resId, eff] of Object.entries(sm.resolutionEffects)) {
      if (!resSet.has(resId)) errs.push(`resolutionEffects ${sm.id}.${resId} not in resolutions[]`);
      if (!Array.isArray(eff.trauma) || !eff.trauma.length)
        errs.push(`resolutionEffects ${sm.id}.${resId} has empty trauma[]`);
      for (const t of eff.trauma || []) {
        if (!t.killed && !t.insane) errs.push(`resolutionEffects ${sm.id}.${resId}: trauma neither killed nor insane`);
        if (!t.target) errs.push(`resolutionEffects ${sm.id}.${resId}: trauma missing target`);
      }
      if (eff.result && !['win', 'lose', 'mixed'].includes(eff.result))
        errs.push(`resolutionEffects ${sm.id}.${resId}: bad result "${eff.result}"`);
    }
  }

  // completeness vs draft: every non-dropped draft entry must survive
  const finalKeys = dbKeys;
  let missing = 0;
  for (const e of draftDb.entries) {
    const key = `${e.section}.${e.id}`;
    if (!finalKeys.has(key)) missing++;
  }
  if (missing) warns.push(`${missing} draft entries dropped from final (intentional drops ok)`);

  return { code, errs, warns, stats: { entries: db.entries.length, sections: db.sections.length, ach: db.achievements.length } };
}

const codes = codesFromArgs(process.argv.slice(2));
let totalErr = 0;
for (const c of codes) {
  const r = validate(c);
  totalErr += r.errs.length;
  const tag = r.errs.length ? 'FAIL' : 'ok  ';
  console.log(`${tag} ${c.padEnd(8)} ${r.stats ? `entries=${r.stats.entries} ach=${r.stats.ach}` : ''}`);
  r.errs.forEach((e) => console.log(`     ✗ ${e}`));
  if (process.env.VERBOSE) r.warns.forEach((w) => console.log(`     ~ ${w}`));
}
console.log(totalErr ? `\n${totalErr} error(s).` : '\nAll valid.');
process.exit(totalErr ? 1 : 0);
