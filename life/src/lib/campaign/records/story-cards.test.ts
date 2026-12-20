import { describe, expect, it } from 'vitest';
import {
	achievementsFor,
	allStoryCardCodes,
	checkPrerequisite,
	getCampaignLog,
	leavableStoryCards
} from '@5argon/arkham-campaign-data';
import { cardByCode, getAllCards } from '$lib/card-data';
import { RESERVED, type LocalLog } from './recorded-state';
import {
	deckStoryCodes,
	deckStoryEntries,
	earnedStoryBox,
	noStoryCardEdits,
	playStoryCards,
	storyCardEdits,
	campaignStoryCodes,
	storyCardPool,
	storyEditsFor,
	withStoryCardEdits,
	type StoryCardEdits
} from './story-cards';

/** A deck whose versions hold these slots, oldest first. */
function deck(id: string, ...versions: Record<string, number>[]) {
	return {
		id,
		versions: versions.map((slots, i) => ({
			sequenceIndex: i,
			ahdbJson: JSON.stringify({ slots })
		}))
	};
}

// Fang of Zburamoarte is a Children of Blood story asset; Roland's .38 Special is a player card.
const withFang = deck('d1', { '01006': 1 }, { '01006': 1, '13030': 1 });

const edits = (e: Partial<StoryCardEdits>): StoryCardEdits => ({ ...noStoryCardEdits(), ...e });

describe('Earned Story Assets/Weaknesses boxes', () => {
	it("fills a box with the story cards of the deck's last version", () => {
		expect(deckStoryCodes(withFang)).toEqual(['13030']);
		expect(earnedStoryBox('cob', withFang)).toEqual([{ code: '13030' }]);
	});

	it('puts hand edits on top of the deck', () => {
		expect(earnedStoryBox('cob', withFang, edits({ added: ['13066'] }))).toEqual([
			{ code: '13030' },
			{ code: '13066' }
		]);
		expect(earnedStoryBox('cob', withFang, edits({ removed: ['13030'] }))).toEqual([]);
	});

	it('saves only the difference from the deck, and nothing when the box matches it', () => {
		const swapped = edits({ added: ['13066'], removed: ['13030'] });
		expect(storyEditsFor('cob', withFang, [{ code: '13066' }])).toEqual(swapped);
		const logs = withStoryCardEdits([], 'd1', swapped);
		expect(logs.map((l) => [l.section, l.key])).toEqual([[RESERVED.storyCards, 'd1']]);
		expect(storyCardEdits(logs).get('d1')).toEqual(swapped);
		const same = storyEditsFor('cob', withFang, [{ code: '13030' }]);
		expect(withStoryCardEdits(logs, 'd1', same)).toEqual([]);
	});

	it('gathers every box of the play, a deck without cards holding only what was added', () => {
		const bare = deck('d2');
		const logs: LocalLog[] = withStoryCardEdits([], 'd2', edits({ added: ['13105'] }));
		expect(playStoryCards('cob', [withFang, bare], logs)).toEqual(new Set(['13030', '13105']));
	});

	const codesOf = (campaign: string, sideStories: string[] = []) =>
		new Set(
			storyCardPool(getAllCards(), campaignStoryCodes(campaign, sideStories)).map((c) => c.code)
		);

	it("offers a campaign's story cards and every basic weakness, but no card a log section keeps", () => {
		const cob = codesOf('cob');
		expect(cob.has('13066')).toBe(true);
		expect(cob.has('01096')).toBe(true);
		expect(cob.has('01006')).toBe(false);
		// The Drowned City's Tidal Tablet is an artifact; Edge of the Earth's Dyer is a partner.
		expect(codesOf('tdc').has('11611')).toBe(false);
		expect(codesOf('eote').has('08714')).toBe(false);
		// The Circle Undone's Ace of Rods is a player card the campaign gives.
		expect(codesOf('tcu').has('05040')).toBe(true);
	});

	it("adds a Return-to campaign's original and the side stories played in it", () => {
		for (const [rt, original] of [
			['rtnotz', 'notz'],
			['rtdwl', 'dwl'],
			['rtptc', 'ptc'],
			['rttfa', 'tfa'],
			['rttcu', 'tcu']
		])
			for (const code of codesOf(original))
				expect(codesOf(rt).has(code), `${rt} ${code}`).toBe(true);
		expect(codesOf('rtnotz').has('01117')).toBe(true);
		expect(codesOf('cob', ['carnevale_of_horrors']).has('82023')).toBe(true);
		expect(codesOf('cob').has('82023')).toBe(false);
	});

	it("offers every campaign's story cards once unlocked, still without section cards", () => {
		const every = new Set(storyCardPool(getAllCards(), null).map((c) => c.code));
		expect(every.has('13066')).toBe(true);
		expect(every.has('01117')).toBe(true);
		expect(every.has('11611')).toBe(false);
		expect(every.has('08714')).toBe(false);
	});

	it('fills a box with a player card a campaign lists', () => {
		expect(deckStoryCodes(deck('d3', { '01006': 1 }, { '01006': 1, '05040': 1 }))).toEqual([
			'05040'
		]);
	});
});

describe('weaknesses a deck had from the start', () => {
	it('leave out a basic one the first version had, even one a campaign lists', () => {
		// The Path to Carcosa gives Paranoia, and The Circle Undone The Tower.
		expect(deckStoryCodes(deck('d', { '01097': 1 }, { '01097': 1, '01022': 1 }))).toEqual([]);
		expect(deckStoryCodes(deck('d', { '05042': 1 }, { '05042': 1 }))).toEqual([]);
		expect(deckStoryCodes(deck('d', { '01096': 1 }, { '01096': 1, '01097': 1 }))).toEqual([
			'01097'
		]);
		// A second copy was gained.
		expect(deckStoryCodes(deck('d', { '01097': 1 }, { '01097': 2 }))).toEqual(['01097']);
	});

	it('treat every basic one as from the start when only the final version is there', () => {
		expect(deckStoryCodes(deck('d', { '01096': 1, '01097': 1, '04102': 1 }))).toEqual(['04102']);
	});

	it("leave out an investigator's signature weakness the first version missed", () => {
		// Hospital Debts, and Cover Up's parallel printing.
		expect(deckStoryCodes(deck('d', { '01096': 1 }, { '01096': 1, '90010': 1 }))).toEqual([]);
		expect(deckStoryCodes(deck('d', { '01096': 1 }, { '01096': 1, '90031': 1 }))).toEqual([]);
	});
});

describe('lines crossed off', () => {
	const box = (campaign: string, ...versions: Record<string, number>[]) =>
		deckStoryEntries(campaign, deck('d', ...versions));

	it('are the cards an earlier version had that the campaign can take', () => {
		const start = { '01006': 1, '01096': 1 };
		const poisoned = { ...start, '04102': 1 };
		expect(box('tfa', start, poisoned, start)).toEqual([{ code: '04102', crossed: true }]);
		expect(box('rttfa', start, poisoned, start)).toEqual([{ code: '04102', crossed: true }]);
		expect(box('tfa', start, poisoned, start, poisoned)).toEqual([{ code: '04102' }]);
		// Nothing in The Innsmouth Conspiracy takes the Waveworn Idol, so the player took it out.
		expect(box('tic', start, { ...start, '07179': 1 }, start)).toEqual([]);
	});

	it('are not a card that only changed into another of its name', () => {
		const start = { '01006': 1, '01096': 1 };
		// The Relic of Ages found, then thrumming; a Task, then its completed side.
		expect(box('tfa', start, { ...start, '04061': 1 }, { ...start, '04191': 1 })).toEqual([
			{ code: '04191' }
		]);
		expect(
			box('tdc', start, { ...start, '11754a': 1 }, { ...start, '11754b': 1 }).some((e) => e.crossed)
		).toBe(false);
	});

	it('come last, and can be crossed off or restored by hand', () => {
		const start = { '01006': 1 };
		const lost = deck('d', start, { ...start, '02140': 1 }, { ...start, '02040': 1 });
		expect(earnedStoryBox('dwl', lost)).toEqual([
			{ code: '02040' },
			{ code: '02140', crossed: true }
		]);
		const swapped = [{ code: '02140' }, { code: '02040', crossed: true as const }];
		const saved = storyEditsFor('dwl', lost, swapped);
		expect(saved).toEqual(edits({ crossed: ['02040'], restored: ['02140'] }));
		const logs = withStoryCardEdits([], 'd', saved);
		expect(earnedStoryBox('dwl', lost, storyCardEdits(logs).get('d'))).toEqual(swapped);
		// Crossed off or not, both were earned.
		expect(playStoryCards('dwl', [lost], logs)).toEqual(new Set(['02040', '02140']));
	});

	it("warn on I've Built Up An Immunity when Poisoned was ever in a box", () => {
		const start = { '01006': 1 };
		const cured = deck('d', start, { ...start, '04102': 1 }, start);
		for (const campaign of ['tfa', 'rttfa']) {
			const { def } = achievementsFor(getCampaignLog(campaign)!).find(
				(a) => a.def.id === 'built_up_an_immunity'
			)!;
			const check = (d: typeof cured) =>
				checkPrerequisite(def, { storyCards: playStoryCards(campaign, [d], []) });
			expect(check(cured), campaign).toBe('warn');
			expect(check(deck('d', start, start)), campaign).toBe('ok');
		}
	});

	it('are offered for a side story item only in a campaign that takes it', () => {
		expect(leavableStoryCards('fhv').has('82023')).toBe(true);
		expect(leavableStoryCards('dwl').has('82023')).toBe(false);
		expect(leavableStoryCards('rtdwl').has('02140')).toBe(true);
		expect(leavableStoryCards('tic').size).toBe(0);
	});
});

describe('the story card lists of campaign-data', () => {
	it('name real cards, none of them a key, an artifact or a partner', () => {
		for (const code of allStoryCardCodes()) {
			const card = cardByCode(code);
			expect(card, code).toBeDefined();
			expect(card!.cardType, code).not.toBe('key');
			expect(card!.traits ?? [], code).not.toContain('Artifact');
			expect(String(card!.encounterSet ?? ''), code).not.toBe('expedition_team');
		}
	});

	it('cover every campaign with a printed log', () => {
		for (const code of [
			'notz',
			'dwl',
			'ptc',
			'tfa',
			'tcu',
			'tdea',
			'tdeb',
			'tic',
			'eoe',
			'tskc',
			'fhv',
			'tdc',
			'boa',
			'cob'
		])
			expect(getCampaignLog(code)?.db.storyCards?.length, code).toBeGreaterThan(0);
	});
});
