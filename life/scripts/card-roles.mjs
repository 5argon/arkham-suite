/**
 * Reads the full card text in `cards-json/pack` (the bundled cards.json has it stripped) and writes
 * `src/lib/data/card-roles.json`: for every player card, the play roles and deck themes its text
 * shows (a role is what the card does at the table, a theme is what a deck built around it does). Only the derived tags ship, never the text.
 *
 *   node scripts/card-roles.mjs            write the file
 *   node scripts/card-roles.mjs --report   also print every tag's cards, for review
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const PACK_DIR = join(here, '../../cards-json/pack');
const OUT = join(here, '../src/lib/data/card-roles.json');

function readPack(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) return readPack(path);
		return name.endsWith('.json') ? JSON.parse(readFileSync(path, 'utf8')) : [];
	});
}

/** A card's own text plus its customization upgrades, lowercased with markup kept. */
const textOf = (c) => `${c.text ?? ''}\n${c.customization_text ?? ''}`.toLowerCase();
const traitsOf = (c) =>
	(c.traits ?? '')
		.split('.')
		.map((t) => t.trim().toLowerCase())
		.filter(Boolean);

const has = (re) => (c) => re.test(textOf(c));
const trait = (t) => (c) => traitsOf(c).includes(t);
const any =
	(...rules) =>
	(c) =>
		rules.some((r) => r(c));
const all =
	(...rules) =>
	(c) =>
		rules.every((r) => r(c));
const isAsset = (c) => c.type_code === 'asset';

/**
 * Tag → rule. Roles (what the card does at the table) come first, then themes (what a deck built
 * around it is doing). Order is the order tags are written in.
 */
const RULES = {
	// ─── Roles ───
	fight: any(
		has(/<b>fight\.?<\/b>/),
		has(/deals? (\+?\d+|x|an additional|\d+ additional) damage/),
		has(/\+\d+ damage/),
		has(/damage to (an|that|each|the attacked|a non-<i>elite<\/i>|a \[\[) ?[a-z\- <>/\]]*enem/),
		has(/for this attack/),
		has(/while (fighting|attacking)/)
	),
	clue: any(
		has(/<b>investigate\.?<\/b>/),
		has(/discovers? (\d+|an|a|x|up to|all|that) ?[a-z ]*clue/),
		has(/discover \d+ (additional )?clue/),
		has(/while investigating/),
		has(/an investigation/),
		has(/additional clue/)
	),
	evade: any(
		has(/<b>evade\.?<\/b>/),
		has(/automatically evade/),
		has(/evades? (that|an|each|the|it)/),
		has(/disengage/),
		has(/while (evading|attempting to evade)/),
		has(/an evasion/)
	),
	move: any(
		has(/<b>move\.?<\/b>/),
		has(/moves? (to|up to|once|twice|into) /),
		has(/move (that|an|each|1|any) [a-z ]*(investigator|enemy|enemies) /),
		has(/additional move action/)
	),
	economy: any(
		has(/gains? (\d+|x|that many|an additional|\d+ additional) resource/),
		has(/reduc\w+ (the|its|that card's) (resource )?cost/),
		has(/costs? \d+ less/),
		has(/take \d+ resources? from/),
		has(/move \d+ resources? from/),
		has(/without paying its (resource )?cost/),
		has(/as if (it|they) were resources/)
	),
	draw: any(
		has(/draws? (\d+|x|a|an|that many|up to \d+|the top|\d+ additional) (additional )?cards?/),
		has(/search (your|the top|their|his or her|an investigator's) [a-z0-9 ]*deck/),
		has(/search your deck/),
		has(/add (it|them|that card|1 of them) to your hand/)
	),
	survive: any(
		has(/heals? (\d+|x|up to|all|that) ?[a-z ]*(damage|horror)/),
		has(/heal \d+/),
		has(/cancel (that|up to \d+|\d+|all) ?[a-z ]*(damage|horror)/),
		has(/(damage|horror) that would be /),
		has(/prevent/),
		// Soak: an asset whose point is its health or sanity. Allies soak as a side effect.
		(c) =>
			isAsset(c) &&
			((c.health ?? 0) >= 2 || (c.sanity ?? 0) >= 2) &&
			!c.slot?.includes('Hand') &&
			!traitsOf(c).includes('ally')
	),
	control: any(
		has(/cancel (that|its|the) (card|treachery|revelation|token|effect|chaos)/),
		has(/revelation effect/),
		has(/(top|look at|search|discard|shuffle)[a-z0-9 ,]*encounter deck/),
		has(/treachery card/),
		has(/(cancel|ignore) that (chaos )?token/),
		has(/remove \d+ doom/),
		has(/removes? [a-z0-9 ]*doom/)
	),
	support: any(
		has(/(an|another|any|each|each other) investigator at (your|a connecting|that) location/),
		has(/another investigator/),
		has(/an investigator('s)? (at|in)/),
		has(/investigator at your location/),
		has(/give (it|that|this|1|an?) [a-z ]*to (an|another)/)
	),
	// ─── Themes ───
	bless: has(/\[bless\]/),
	curse: has(/\[curse\]/),
	seal: any(has(/\bseals? /), has(/\bsealed\b/)),
	doom: all(
		has(/\bdoom\b/),
		(c) =>
			!/remove \d+ doom|removes? [a-z0-9 ]*doom/.test(textOf(c)) ||
			/place \d+ doom|places? [a-z0-9 ]*doom|add \d+ doom/.test(textOf(c))
	),
	exile: has(/\bexile\b/),
	oversucceed: has(/succeed(s|ed)? by/),
	failure: any(
		has(/if (you|this|that) [a-z ]*fail/),
		has(/fail(s|ed)? by/),
		has(/when you (would )?fail/),
		has(/after you fail/),
		has(/(test|attack|investigation) fails/)
	),
	recursion: has(/discard pile/),
	lowMoney: any(
		has(/(\d+|five) or fewer resources/),
		has(/no resources/),
		has(/you have 0 resources/)
	),
	bigMoney: all(
		any(
			has(/(\d+|ten|five) or more resources/),
			has(/for (each|every) (\d+ )?resources? (you have|in your)/),
			has(/spend (\d+|x) resources?:/),
			has(/number of resources/)
		),
		(c) => !RULES.lowMoney(c)
	),
	bigHand: any(has(/cards? in your hand/), has(/hand size/), has(/(\d+) or more cards in/)),
	tokens: any(
		has(/chaos tokens?/),
		has(/reveal (another|an additional|\d+)/),
		has(/\[(skull|cultist|tablet|elder_thing|auto_fail|elder_sign)\]/)
	),
	topdeck: any(
		has(/top (\d+ |x )?cards? of (your|the encounter|an investigator's|any)/),
		has(/bottom of (your|the) /),
		has(/look at the top/)
	),
	parley: has(/\bparley\b/),
	cancel: any(has(/\bcancel/), has(/\bignore/)),
	healHorror: has(/heals? [^.]*horror/),
	healDamage: has(/heals? [^.]*damage/),
	search: has(/search (your|the|their|any|an investigator's|his or her)[^.]*deck/),
	charges: has(/uses \((\d+|x) charges?\)/),
	ammo: has(/uses \((\d+|x) ammo\)/),
	uses: has(/uses \(\d+|uses \(x/),
	swarm: has(/swarming|swarm/),
	myriad: has(/myriad\./),
	bonded: (c) => !!c.bonded_cards || !!c.bonded_to,
	customizable: (c) => !!c.customization_options,
	fast: has(/(^|\n)fast\./),
	firearm: trait('firearm'),
	melee: trait('melee'),
	spell: trait('spell'),
	tome: trait('tome'),
	ally: trait('ally'),
	tool: trait('tool'),
	relic: trait('relic'),
	charm: trait('charm'),
	trick: trait('trick'),
	tactic: trait('tactic'),
	insight: trait('insight'),
	spirit: trait('spirit'),
	ritual: trait('ritual'),
	fortune: trait('fortune'),
	science: trait('science'),
	illicit: trait('illicit'),
	talent: trait('talent'),
	upgrade: trait('upgrade'),
	trap: trait('trap'),
	armor: trait('armor'),
	practiced: trait('practiced'),
	innate: trait('innate')
};

const printed = readPack(PACK_DIR);
const byCode = new Map(printed.map((c) => [c.code, c]));
// A reprint lists only what differs from the printing it duplicates.
const cards = printed.map((c) => (c.duplicate_of ? { ...byCode.get(c.duplicate_of), ...c } : c));
const isPlayerCard = (c) =>
	['asset', 'event', 'skill'].includes(c.type_code) && c.faction_code !== 'mythos' && !c.hidden;

const out = {};
const byTag = Object.fromEntries(Object.keys(RULES).map((t) => [t, []]));
let untagged = [];
for (const c of cards.filter(isPlayerCard).sort((a, b) => a.code.localeCompare(b.code))) {
	const tags = Object.entries(RULES)
		.filter(([, rule]) => rule(c))
		.map(([tag]) => tag);
	if (!tags.length) {
		untagged.push(c);
		continue;
	}
	out[c.code] = tags;
	for (const t of tags) byTag[t].push(c);
}

const TAGS = Object.keys(RULES);
// Each card's tags as indices into `tags`, to keep the file small.
const file = {
	tags: TAGS,
	cards: Object.fromEntries(
		Object.entries(out).map(([code, tags]) => [code, tags.map((t) => TAGS.indexOf(t))])
	)
};
writeFileSync(OUT, JSON.stringify(file));
console.log(`${Object.keys(out).length} cards tagged, ${untagged.length} untagged → ${OUT}`);

if (process.argv.includes('--report')) {
	const label = (c) => `${c.name}${c.xp ? ` (${c.xp})` : ''}`;
	for (const [tag, list] of Object.entries(byTag)) {
		const names = [...new Set(list.map(label))];
		console.log(`\n## ${tag} — ${names.length}\n${names.join(' · ')}`);
	}
	console.log(
		`\n## untagged — ${untagged.length}\n${[...new Set(untagged.map(label))].join(' · ')}`
	);
}
