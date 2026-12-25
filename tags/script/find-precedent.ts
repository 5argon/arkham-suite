/**
 * find-precedent — given a card (code or free text), print the most similar CONFIRMED
 * tagged cards with their tags. This is the tagging agent's "open the confirmed pack in
 * another tab": every tag you apply should be citable to a precedent this tool surfaces.
 *
 * Usage:
 *   node script/find-precedent.ts <card-code>        tagged or not yet
 *   node script/find-precedent.ts "free text…"       arbitrary rules text
 *   -n N                                             number of results (default 8)
 *
 * Output: (1) same-NAME cards across packs (level variants — check for convention drift),
 * (2) top-N textually similar confirmed cards (TF-IDF cosine over unigrams+bigrams; icon
 * tokens like [action]/[reaction] are kept as tokens), each with its full text and tags,
 * (3) the rulings on those tags.
 */
import { cosine, loadCorpus, loadRulings, noteOf, tfidfIndex, type CorpusCard as Card } from "./lib.ts";

// ---------- args ----------
const argv = process.argv.slice(2);
let topN = 8;
const nIdx = argv.indexOf("-n");
if (nIdx !== -1) {
  topN = Number(argv[nIdx + 1]) || topN;
  argv.splice(nIdx, 2);
}
// --exclude code,code — hide these confirmed cards from the precedent pool entirely
// (calibration mode: a sampled card must not surface itself or its sampled peers)
const exclude = new Set<string>();
const exIdx = argv.indexOf("--exclude");
if (exIdx !== -1) {
  for (const c of (argv[exIdx + 1] ?? "").split(",").filter(Boolean)) exclude.add(c);
  argv.splice(exIdx, 2);
}
const query = argv.join(" ").trim();
if (!query) {
  console.error('Usage: node script/find-precedent.ts <card-code | free text…> [-n N] [--exclude code,code]');
  process.exit(1);
}

const corpus = await loadCorpus();

// ---------- resolve the query to a text (and maybe a name) ----------
let queryText = query;
let queryName: string | undefined;
let queryLabel = "free text";
if (/^\d{5}[a-z]?$/.test(query)) {
  const found = corpus.find((c) => c.code === query);
  if (!found) {
    console.error(`No tagged card ${query}: yarn import-cards adds one`);
    process.exit(1);
  }
  queryText = found.text;
  queryName = found.name;
  if ((found as { subtype?: string }).subtype)
    console.log(`NOTE: ${found.name} is a weakness — weaknesses are never tagged; leave its tags empty.\n`);
  queryLabel = `${found.name} (${found.code}) [${found.pack}]`;
}

// the precedent POOL excludes calibration cards and the untagged weaknesses (query resolution
// above used the full corpus)
const pool = corpus.filter((c) => !exclude.has(c.code) && !c.subtype);

// ---------- TF-IDF cosine ----------
const index = tfidfIndex(pool.map((c) => c.text));
const qv = index.vectorize(queryText);
const scored = pool
  .map((c, i) => ({ c, score: cosine(qv, index.docs[i]) }))
  .filter(({ c, score }) => score > 0 && c.code !== query)
  .sort((a, b) => b.score - a.score);

// ---------- print ----------
const printCard = (c: Card, prefix = "") => {
  console.log(`${prefix}${c.name} (${c.code}) [${c.pack}]`);
  console.log(`  text: ${c.text.replace(/\n/g, "\n        ")}`);
  if (c.note) console.log(`  note: ${c.note}`);
  if (c.tags.length)
    for (const t of c.tags) {
      console.log(`  tag:  ${JSON.stringify(t)}`);
      const note = noteOf(c, t);
      if (note) console.log(`        note: ${note}`);
    }
  else console.log("  tag:  (none)");
  console.log();
};

console.log(`QUERY: ${queryLabel}`);
console.log(`  ${queryText.replace(/\n/g, "\n  ")}\n`);

if (queryName) {
  const twins = pool.filter((c) => c.name === queryName && c.code !== query);
  if (twins.length) {
    console.log(`== SAME NAME (${twins.length}) — level variants; check for convention drift ==`);
    for (const t of twins) printCard(t);
  }
}

console.log(`== TOP ${topN} SIMILAR CONFIRMED CARDS ==`);
const similar = scored.slice(0, topN);
for (const { c, score } of similar) printCard(c, `${score.toFixed(3)}  `);

const twinTags = queryName ? pool.filter((c) => c.name === queryName && c.code !== query).flatMap((c) => c.tags) : [];
const shown = [...new Set([...twinTags, ...similar.flatMap(({ c }) => c.tags)].map((t) => t.type))].sort();
const rulings = await loadRulings();
console.log("== RULINGS ON THE TAGS ABOVE ==");
for (const id of shown) for (const line of rulings.of(id)) console.log(`${id}: ${line}`);
