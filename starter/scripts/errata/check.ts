import { readFileSync } from 'node:fs';
import path from 'node:path';

import { errataPatches, guideErrata, leftOut } from '../../src/lib/errata/errata';

/**
 * Lists the corrections of the FAQ and the Grimoire that have no errata card, after a new one comes out.
 * They come from https://github.com/arkham-build/arkhamlcg-metadata. Corrections of player cards are
 * passed over, as are the ones in `leftOut`.
 *
 * Usage: yarn render:errata:check
 */
const source = 'https://raw.githubusercontent.com/arkham-build/arkhamlcg-metadata/main/errata';

interface CardRuling {
	card_codes: string[];
	citation: string;
	ruling: string;
}

interface GuideRuling {
	cycles?: string[];
	scenario_codes?: string[];
	citation: string;
	ruling: string;
}

async function json<T>(file: string): Promise<T> {
	const response = await fetch(`${source}/${file}`);
	if (!response.ok) throw new Error(`${file}: ${response.status}`);
	return (await response.json()) as T;
}

const cards: {
	code: string;
	name: string;
	type_code: string;
	pack_code: string;
	encounter_code?: string;
	text?: string;
}[] = JSON.parse(
	readFileSync(path.join(import.meta.dirname, '../../src/lib/data/cards.json'), 'utf8')
);
/**
 * One side of a card may go with a letter here and without one there.
 */
const plain = (code: string) => code.replace(/[a-z]$/, '');
/**
 * A reward comes in an encounter set, but is a player card once earned.
 */
const isPlayerCard = (card: (typeof cards)[number]) =>
	!card.encounter_code || card.text?.startsWith('Reward.');
const cardOf = new Map(cards.map((card) => [plain(card.code), card]));

const covered = new Set([
	...errataPatches.flatMap(({ errata }) =>
		errata.flatMap(({ citation, cards: on }) => on.map(({ code }) => `${citation} ${plain(code)}`))
	),
	...leftOut.flatMap(({ citation, codes }) => codes.map((code) => `${citation} ${plain(code)}`))
]);

let missing = 0;
for (const { card_codes, citation, ruling } of await json<CardRuling[]>('card_errata.json')) {
	const about = card_codes.flatMap((code) => cardOf.get(plain(code)) ?? []);
	if (about.length > 0 && about.every(isPlayerCard)) continue;
	if (card_codes.some((code) => covered.has(`${citation} ${plain(code)}`))) continue;
	missing++;
	const names = about.map(({ code, name, type_code }) => `${name} (${type_code} ${code})`);
	console.log(`\n${citation} ${names.join(', ') || card_codes.join(', ')}\n${ruling}`);
}

/**
 * The guide of ours a correction belongs to, by its campaign or by its scenario.
 */
function guideOf({ cycles = [], scenario_codes = [] }: GuideRuling) {
	const packs = cards
		.filter((card) => card.encounter_code && scenario_codes.includes(card.encounter_code))
		.map((card) => card.pack_code);
	const products = [...cycles, ...cycles.map((cycle) => `${cycle}c`), ...scenario_codes, ...packs];
	return guideErrata.find(({ product }) => products.includes(product));
}

const guideRulings = await json<GuideRuling[]>('campaign_errata.json');
for (const [guide, ofGuide] of Map.groupBy(guideRulings, guideOf)) {
	for (const [citation, rulings] of Map.groupBy(ofGuide, (ruling) => ruling.citation)) {
		const have = guide?.errata.filter((erratum) => erratum.citation === citation).length ?? 0;
		if (rulings.length <= have) continue;
		missing += rulings.length - have;
		console.log(
			`\n${citation} campaign guide of ${guide?.product ?? 'no card yet'}: ${have} of ${rulings.length} are there`
		);
		for (const { ruling, scenario_codes } of rulings) {
			console.log(`- ${scenario_codes?.[0] ?? ''} ${ruling}`);
		}
	}
}

console.log(missing === 0 ? 'Every correction has its card.' : `\n${missing} without a card.`);
