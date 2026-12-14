#!/usr/bin/env node
// Writes data/season-<n>-pool.json from the season's ArkhamSealed promo, the pool the
// organizer links to ("export an investigator's pool directly to arkham.build").
//
//   node tools/fetch-pool.mjs <season number> <promo slug>
//   node tools/fetch-pool.mjs 1 pbg-limited-season1
//
// The promo lists the investigators; each one's pool is the same list of card codes,
// which this checks before writing.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [season, slug] = process.argv.slice(2);
if (!season || !slug) {
	console.error('usage: fetch-pool.mjs <season number> <promo slug>');
	process.exit(1);
}
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.arkhamsealed.com';

const promo = await (await fetch(`${SITE}/api/promo/${slug}`)).json();
const pools = new Map();
for (const inv of promo.investigators) {
	const url = `${SITE}/cardpool/${slug}--${inv.code}/ab`;
	const csv = await (await fetch(url)).text();
	const cards = csv
		.trim()
		.split('\n')
		.slice(1)
		.map((line) => {
			const [code, quantity] = line.split(',');
			return { code: code.trim(), quantity: Number(quantity) };
		})
		.sort((a, b) => a.code.localeCompare(b.code));
	pools.set(inv.code, { url, cards });
}
const [first, ...rest] = [...pools.values()];
for (const other of rest) {
	if (JSON.stringify(other.cards) !== JSON.stringify(first.cards)) {
		console.error(`pools differ between investigators (${other.url}); the season needs a pool per investigator`);
		process.exit(1);
	}
}
if (first.cards.length !== promo.cardCount) {
	console.warn(`promo says ${promo.cardCount} cards, the pool has ${first.cards.length}`);
}
const out = path.join(ROOT, 'data', `season-${season}-pool.json`);
fs.writeFileSync(out, JSON.stringify({ source: first.url, cards: first.cards }, null, 1) + '\n');
console.log(`wrote ${path.relative(ROOT, out)}: ${first.cards.length} cards, ${promo.investigators.length} investigators`);
