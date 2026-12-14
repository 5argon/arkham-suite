import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { CardCode } from '@5argon/arkham-kohaku';
import { cardByCode, getAllCards } from '$lib/card-data';
import cardTags from '$lib/data/card-tags.json';
import { DEFAULT_PROFILE_SETTINGS } from '$lib/campaign/profile/profile-settings';
import { WIDGET_CATALOGUE } from '$lib/campaign/profile/profile-widgets';
import type { WidgetDef } from '$lib/campaign/profile/widget-def';
import { searchQueryOf } from '$lib/campaign/utils/card-query';
import { countTaboo } from '$lib/campaign/utils/card-forms';
import { parallelPrinting } from '$lib/campaign/decks/card-identity';
import { ACCOUNT_SUBJECT } from '$lib/database/profile-cache';
import { buildSubjectPayload } from '$lib/database/profile-local';
import type { RenderContext } from './widget-renderer';
import { WIDGET_RENDERERS } from './widget-renderers';
import { databaseWithPlayer } from '$lib/database/test-database';

/**
 * Every card list a widget can show, as reviewed on arkham.life, so a change to the tags or a filter
 * shows here as cards moving in or out instead of only on the site. The lists are each investigator's,
 * whatever the profile owns. Each one says what it is for: its title, why it shows these cards, the
 * investigator's ability (and the parallel's, when there is one), and its rule as a query. A list that
 * counting the latest taboo list changes follows as its taboo twin. When lists change, widget-cards-review.md beside
 * life's package.json has each card that moved with its text and tags, to judge it against the why.
 * Keep a change that is meant with `yarn widget-cards:accept`.
 */

const SNAPSHOT = fileURLToPath(new URL('./__snapshots__/widget-cards.txt', import.meta.url));
const REVIEW = fileURLToPath(new URL('../../../../../widget-cards-review.md', import.meta.url));
/** The card text, which arkham.life itself never reads: the tags package's export of it. */
const CARD_TEXT = fileURLToPath(
	new URL('../../../../../../tags/json/export/cards.json', import.meta.url)
);

const texts = new Map<string, string>(
	existsSync(CARD_TEXT)
		? (JSON.parse(readFileSync(CARD_TEXT, 'utf8')) as { code: string; text?: string }[]).map(
				(c) => [c.code, (c.text ?? '').replace(/\s*\n\s*/g, ' / ')]
			)
		: []
);
/** Reprints by the card they reprint. The export has some cards only under a reprint's code (the
 *  Core Set investigators under the Revised Core Set's). */
const reprints = new Map<string, string[]>();
for (const c of getAllCards()) {
	if (c.duplicateOf) reprints.set(c.duplicateOf, [...(reprints.get(c.duplicateOf) ?? []), c.code]);
}
/** A card's text, or a reprint's when the export has only that. */
const textOf = (code: string): string | undefined =>
	texts.get(code) ||
	reprints
		.get(code)
		?.map((r) => texts.get(r))
		.find(Boolean);
const TAGS = (cardTags as { cards: Record<string, string[]> }).cards;

const payload = buildSubjectPayload(databaseWithPlayer({ name: 'x' }), ACCOUNT_SUBJECT);
const context = (def: WidgetDef, investigator: CardCode | null) =>
	({
		payload,
		def,
		slot: { id: def.id },
		family: null,
		classFilter: null,
		stat: null,
		investigator,
		ctx: DEFAULT_PROFILE_SETTINGS,
		blob: null,
		slice: (x: unknown) => x,
		pick: () => null
	}) as unknown as RenderContext;

interface Section {
	heading: string;
	about: string[];
	codes: string[];
}

const nameOf = (code: string) => cardByCode(code)?.name ?? '?';

function currentSections(): Section[] {
	const sections: Section[] = [];
	for (const def of WIDGET_CATALOGUE) {
		const renderer = WIDGET_RENDERERS[def.id];
		if (!renderer?.cards) continue;
		for (const investigator of def.investigators ?? [null]) {
			const c = context(def, investigator);
			const cls = investigator ? (cardByCode(investigator)?.cardClass?.class1 ?? '') : '';
			const title =
				investigator && def.investigatorLabel
					? def.investigatorLabel({ investigator, cls })
					: def.label();
			const search = renderer.search?.(c);
			const parallel = investigator ? parallelPrinting(investigator)?.code : undefined;
			const about = [
				`title: ${title}`,
				...(def.why ? [`why: ${def.why}`] : []),
				...(investigator && textOf(investigator) ? [`ability: ${textOf(investigator)}`] : []),
				...(parallel && textOf(parallel) ? [`parallel ability: ${textOf(parallel)}`] : []),
				...(search ? [`rule: ${searchQueryOf(search)}`] : [])
			];
			sections.push({
				heading: investigator ? `${def.id} · ${investigator} ${nameOf(investigator)}` : def.id,
				about,
				codes: [...renderer.cards(investigator)].sort()
			});
		}
	}
	return sections;
}

const render = (sections: Section[]) =>
	`${sections
		.map((s) =>
			[
				`## ${s.heading} (${s.codes.length})`,
				...s.about,
				...s.codes.map((code) => `${code} ${nameOf(code)}`)
			].join('\n')
		)
		.join('\n\n')}\n`;

/** The kept lists, by heading: the codes of each. */
function keptLists(): Map<string, Set<string>> {
	const kept = new Map<string, Set<string>>();
	if (!existsSync(SNAPSHOT)) return kept;
	for (const block of readFileSync(SNAPSHOT, 'utf8').split('\n\n')) {
		const [first, ...rest] = block.trim().split('\n');
		const heading = /^## (.*) \(\d+\)$/.exec(first ?? '')?.[1];
		if (!heading) continue;
		const codes = rest.filter((l) => !/^[a-z][a-z ]*: /.test(l)).map((l) => l.split(' ')[0]);
		kept.set(heading, new Set(codes));
	}
	return kept;
}

/** A card for the reviewer: what it is, its text and its tags. */
function cardForReview(code: string): string {
	const card = cardByCode(code);
	const facts = [card?.cardType, card?.cardClass?.class1, `level ${card?.xp ?? 0}`].filter(Boolean);
	const bonded = card?.bondedCardsCardCodes ?? [];
	return [
		`- ${code} ${nameOf(code)} (${facts.join(', ')})`,
		`  text: ${textOf(code) || '(not in the tags export)'}`,
		`  tags: ${(TAGS[code] ?? []).join(' ') || '(none)'}`,
		...bonded.map(
			(b) => `  bonded ${b} ${nameOf(b)}: ${textOf(b) ?? ''} [${(TAGS[b] ?? []).join(' ')}]`
		)
	].join('\n');
}

/** What moved since the kept lists, for a reviewer to judge against each widget's why. */
function review(sections: Section[], kept: Map<string, Set<string>>): string | null {
	const parts: string[] = [];
	for (const s of sections) {
		const before = kept.get(s.heading);
		const now = new Set(s.codes);
		const added = s.codes.filter((c) => !before?.has(c));
		const removed = [...(before ?? [])].filter((c) => !now.has(c));
		if (before && added.length === 0 && removed.length === 0) continue;
		parts.push(
			[
				`## ${s.heading}${before ? '' : ' (new list)'}`,
				...s.about,
				...(added.length ? ['', `Joined (${added.length}):`, ...added.map(cardForReview)] : []),
				...(removed.length ? ['', `Left (${removed.length}):`, ...removed.map(cardForReview)] : [])
			].join('\n')
		);
	}
	const gone = [...kept.keys()].filter((h) => !sections.some((s) => s.heading === h));
	if (gone.length) parts.push(`## Lists no longer there\n${gone.map((h) => `- ${h}`).join('\n')}`);
	if (!parts.length) return null;
	return [
		'# Widget card lists that changed',
		'',
		"For each card, judge it against the widget's why and the investigator's ability: a card that",
		'joined and belongs, or left and never belonged, is the change to keep (`yarn widget-cards:accept`',
		'in life). Otherwise fix the tag or the filter.',
		'',
		parts.join('\n\n')
	].join('\n');
}

/** Every list as printed, and after it, where counting the latest taboo list (the site's default) gives
 *  other cards or another rule, the list with it as `<heading> · taboo`. */
function allSections(): Section[] {
	countTaboo('regular');
	const printed = currentSections();
	countTaboo('both');
	const withTaboo = new Map(currentSections().map((s) => [s.heading, s]));
	countTaboo('regular');
	const same = (a: Section, b: Section) =>
		a.codes.join() === b.codes.join() && a.about.join('\n') === b.about.join('\n');
	return printed.flatMap((s) => {
		const t = withTaboo.get(s.heading);
		return t && !same(s, t) ? [s, { ...t, heading: `${s.heading} · taboo` }] : [s];
	});
}

describe('widget cards', () => {
	it('are what was reviewed', async () => {
		const sections = allSections();
		expect(sections.length).toBeGreaterThan(50);
		const report = review(sections, keptLists());
		if (report) {
			writeFileSync(REVIEW, `${report}\n`);
			console.log(`Widget card lists changed: read ${REVIEW}\n\n${report}`);
		} else {
			rmSync(REVIEW, { force: true });
		}
		await expect(render(sections)).toMatchFileSnapshot(SNAPSHOT);
	});
});
