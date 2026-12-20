import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import { cardByCode, getAllCards } from '$lib/card-data';
import cardTags from '$lib/data/card-tags.json';
import { WIDGET_CATALOGUE } from '$lib/campaign/profile/profile-widgets';
import type { WidgetDef } from '$lib/campaign/profile/widget-def';
import { ruleOf, type CardFilter, type CardRule } from '$lib/campaign/utils/card-query';
import { anyForm, countTaboo } from '$lib/campaign/utils/card-forms';
import { parallelPrinting } from '$lib/campaign/decks/card-identity';
import { WIDGET_RENDERERS } from './widget-renderers';

/**
 * Every card list a widget can show, as reviewed: each investigator's, whatever the profile owns, and
 * each part its dropdown narrows it to. They are kept in the tags package (`tags/reference/widgets.json`)
 * with what each widget is for and its rule, so a change to a tag is judged there, without this site
 * (`yarn changes` in tags). Here the widgets themselves have to give the same lists, so a change to a
 * filter shows. When they differ, widget-cards-review.md beside life's package.json has each card that
 * moved. Keep a change that is meant with `yarn widget-cards:accept`.
 */

const KEPT = fileURLToPath(
	new URL('../../../../../../tags/reference/widgets.json', import.meta.url)
);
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

/** One list of a widget, as kept. */
interface KeptList {
	/** Whose page it is on, for an investigator's own widget, and the code of their parallel. */
	investigator?: CardCode;
	parallel?: CardCode;
	/** The title, when it depends on the investigator. */
	title?: string;
	/** The part of the widget's dropdown, out of the list before it. */
	choice?: string;
	/** The list as a query among tags, and how it counts bonded cards; null when no query says it. */
	rule: string | null;
	bonded?: CardRule['bonded'];
	cards: CardCode[];
	/** The list when each card counts as the latest taboo list has it, if that differs. A profile that
	 *  counts both versions shows the cards of either. */
	taboo?: CardCode[];
}

interface KeptWidget {
	id: string;
	title: string;
	/** What its investigator wants from these cards. */
	why?: string;
	lists: KeptList[];
}

const nameOf = (code: string) => cardByCode(code)?.name ?? '?';
const sorted = (codes: Iterable<CardCode>): CardCode[] => [...codes].sort();

function listsOf(def: WidgetDef): KeptList[] {
	const renderer = WIDGET_RENDERERS[def.id];
	return (def.investigators ?? [null]).flatMap((investigator) => {
		const cards = sorted(renderer.cards!(investigator));
		const cls = investigator ? (cardByCode(investigator)?.cardClass?.class1 ?? '') : '';
		const parallel = investigator ? parallelPrinting(investigator)?.code : undefined;
		const whole: KeptList = {
			...(investigator ? { investigator } : {}),
			...(parallel ? { parallel } : {}),
			...(investigator && def.investigatorLabel
				? { title: def.investigatorLabel({ investigator, cls }) }
				: {}),
			...(renderer.rule?.(investigator) ?? { rule: null }),
			cards
		};
		const parts = (renderer.choices?.() ?? []).flatMap(({ label, has }): KeptList[] => {
			const part = cards.filter((code) => anyForm(has)(cardByCode(code) as Card));
			return part.length === cards.length
				? []
				: [{ choice: label, ...(ruleOf(null, has as CardFilter) ?? { rule: null }), cards: part }];
		});
		return [whole, ...parts];
	});
}

/** Every widget's lists as printed, each with its twin where the latest taboo list gives other cards. */
function currentWidgets(): KeptWidget[] {
	const defs = WIDGET_CATALOGUE.filter((def) => WIDGET_RENDERERS[def.id]?.cards);
	countTaboo('taboo');
	const withTaboo = new Map(defs.map((def) => [def.id, listsOf(def)]));
	countTaboo('regular');
	const same = (a: KeptList, b: KeptList) =>
		a.investigator === b.investigator && a.choice === b.choice;
	return defs.map((def) => ({
		id: def.id,
		title: def.label(),
		...(def.why ? { why: def.why } : {}),
		lists: listsOf(def).map((list) => {
			const taboo = withTaboo.get(def.id)!.find((t) => same(t, list))?.cards ?? [];
			return taboo.join() === list.cards.join() ? list : { ...list, taboo };
		})
	}));
}

/** The file's text: a list of codes on one line. The tags package writes it the same way. */
const fileOf = (widgets: KeptWidget[]): string =>
	`${JSON.stringify({ widgets }, null, 1).replace(/\[\s+("[^\]]*")\s+\]/g, (_, codes: string) => `[${codes.replace(/\s+/g, ' ')}]`)}\n`;

/** A list for the reviewer: what it is called, what it is for, and its cards. */
interface Section {
	heading: string;
	about: string[];
	codes: CardCode[];
}

/** Each list by its heading, and its taboo twin as `<heading> · taboo`. */
const sectionsOf = (widgets: KeptWidget[]): Section[] =>
	widgets.flatMap((w) =>
		w.lists.flatMap((list): Section[] => {
			const { investigator, parallel, choice, rule, cards, taboo } = list;
			const heading = [
				w.id,
				...(investigator ? [`${investigator} ${nameOf(investigator)}`] : []),
				...(choice ? [choice] : [])
			].join(' · ');
			const about = [
				`title: ${list.title ?? w.title}`,
				...(w.why ? [`why: ${w.why}`] : []),
				...(investigator && textOf(investigator) ? [`ability: ${textOf(investigator)}`] : []),
				...(parallel && textOf(parallel) ? [`parallel ability: ${textOf(parallel)}`] : []),
				...(rule ? [`rule: ${rule}`] : [])
			];
			return [
				{ heading, about, codes: cards },
				...(taboo ? [{ heading: `${heading} · taboo`, about, codes: taboo }] : [])
			];
		})
	);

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
function review(now: KeptWidget[], before: KeptWidget[]): string | null {
	const sections = sectionsOf(now);
	const kept = new Map(sectionsOf(before).map((s) => [s.heading, new Set(s.codes)]));
	const parts: string[] = [];
	for (const s of sections) {
		const known = kept.get(s.heading);
		const added = s.codes.filter((c) => !known?.has(c));
		const removed = [...(known ?? [])].filter((c) => !s.codes.includes(c));
		if (known && added.length === 0 && removed.length === 0) continue;
		parts.push(
			[
				`## ${s.heading}${known ? '' : ' (new list)'}`,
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

describe('widget cards', () => {
	it('are what was reviewed', () => {
		const widgets = currentWidgets();
		expect(widgets.length).toBeGreaterThan(50);
		const now = fileOf(widgets);
		const before = existsSync(KEPT) ? readFileSync(KEPT, 'utf8') : '{"widgets":[]}';
		const report = review(widgets, (JSON.parse(before) as { widgets: KeptWidget[] }).widgets);
		if (process.env.WIDGET_CARDS === 'accept') writeFileSync(KEPT, now);
		else if (report) {
			writeFileSync(REVIEW, `${report}\n`);
			console.log(`Widget card lists changed: read ${REVIEW}\n\n${report}`);
		}
		if (!report || process.env.WIDGET_CARDS === 'accept') rmSync(REVIEW, { force: true });
		// Words and rules too: the tags package works from them.
		expect(readFileSync(KEPT, 'utf8') === now, 'run `yarn widget-cards:accept` to keep them').toBe(
			true
		);
	});
});
