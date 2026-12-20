import { describe, expect, it } from 'vitest';
import { BasicAction, type Card } from '@5argon/arkham-kohaku';
import cardTags from '$lib/data/card-tags.json';
import { getAllCards } from '$lib/card-data';
import { canonPlayerCards } from '$lib/campaign/decks/card-identity';
import { INVESTIGATOR_RENDERERS } from '$lib/components/profile/_framework/investigator-renderers';
import { SHARED_RENDERERS } from '$lib/components/profile/_framework/shared-renderers';
import { anyForm, cardForms, countTaboo } from './card-forms';
import {
	addsTwoCurses,
	isBigSpending,
	findsSkull,
	isSkullPayoff,
	isSelfExhaustingAsset,
	isExpendableAsset,
	isSelfDiscardingAsset,
	isValueAlly,
	isTestless,
	usesSpellAction,
	soaksFourOrMore,
	paysOffDefeat,
	forcesElderSign,
	findsElderSign,
	isToughAsset,
	preventsDefeat,
	hurtsYourself,
	isClueDropping,
	isInvestigationSucceedBy,
	placesOwnClue,
	eventWithAction,
	hasAction,
	healsDamage,
	healsHorror,
	hasTrait,
	isCustomizable,
	isFastEvent,
	isResourceTalent,
	isTarot,
	worksWithBless
} from './card-filters';
import { askedTags, hasTag, isKnownTag, isTagged } from './card-tags';

describe('card tags', () => {
	it('every tag a widget asks for is one some card has', () => {
		// Loading the renderers made their filters.
		expect(Object.keys(SHARED_RENDERERS).length).toBeGreaterThan(0);
		expect(Object.keys(INVESTIGATOR_RENDERERS).length).toBeGreaterThan(0);
		expect(askedTags.size).toBeGreaterThan(20);
		expect([...askedTags].filter((id) => !isKnownTag(id))).toEqual([]);
	});

	it('covers every player card', () => {
		expect(
			canonPlayerCards()
				.filter((c) => !isTagged(c))
				.map((c) => c.name)
		).toEqual([]);
	});

	it('has what the upgrades of a customizable card give, each in its own form', () => {
		const customizable = canonPlayerCards().filter(isCustomizable);
		expect(Object.keys(cardTags.upgrades).sort()).toEqual(customizable.map((c) => c.code).sort());
		for (const c of customizable) {
			const ids = cardTags.cards[c.code as keyof typeof cardTags.cards];
			for (const { option, boxes } of cardTags.upgrades[c.code as keyof typeof cardTags.upgrades])
				expect(c.customizationOptions?.[option]?.xp, `${c.name} ${option}`).toBe(boxes);
			for (const id of ids) expect(anyForm(hasTag(id))(c), `${c.name} ${id}`).toBe(true);
		}
		const axe = customizable.find((c) => c.name === 'Runic Axe')!;
		const forms = cardForms(axe).map((f) => f.card);
		expect(forms.map(hasTrait('relic'))).toEqual(forms.map((_, i) => i === 1));
		expect(forms.map(healsHorror)).toEqual(forms.map((_, i) => i === 2));
		expect(forms.every(hasAction(BasicAction.Fight))).toBe(true);
	});

	it('read the details of a tag', () => {
		const named = (name: string) => getAllCards().find((c) => c.name === name)!;
		expect(addsTwoCurses(named('Deep Knowledge'))).toBe(true);
		expect(addsTwoCurses(named('Tempt Fate'))).toBe(false);
		// You choose how many.
		expect(addsTwoCurses(named('Ríastrad'))).toBe(true);
		expect(addsTwoCurses(named('Accursed'))).toBe(true);
		expect(addsTwoCurses(named('Wicked Athame'))).toBe(true);
		expect(addsTwoCurses(named('Rite of Equilibrium'))).toBe(true);
		// The game sets how many.
		expect(addsTwoCurses(named('Stirring Up Trouble'))).toBe(false);
		expect(addsTwoCurses(named('Justify the Means'))).toBe(false);
		expect(placesOwnClue(named('Forewarned'))).toBe(true);
		expect(placesOwnClue(named('Quick Study'))).toBe(true);
		// From the token bank, and up to 3 at once.
		expect(placesOwnClue(named('Mysteries Remain'))).toBe(false);
		expect(placesOwnClue(named('Captivating Discovery'))).toBe(false);
		// Pays off dropping clues, without dropping one.
		expect(placesOwnClue(named('Press Pass'))).toBe(false);
		expect(isClueDropping(named('Press Pass'))).toBe(true);
		expect(isClueDropping(named('Research Notes'))).toBe(true);
		// Resources from the pool, pumped into a stat, or a big price; not evidence on the card.
		expect(isBigSpending(named('Streetwise'))).toBe(true);
		expect(isBigSpending(named('Lola Santiago'))).toBe(true);
		// Spends 3 and gains 3 back if you succeed: a pool to keep, not to spend.
		expect(isBigSpending(named('High Roller'))).toBe(false);
		expect(hasTag('c-big-money')(named('High Roller'))).toBe(true);
		expect(hasTag('c-economy')(named('High Roller'))).toBe(false);
		expect(hasTag('c-gain-resource')(named('High Roller'))).toBe(false);
		expect(isBigSpending(named('"Watch this!"'))).toBe(true);
		// 2 at a time, or an asset however much it costs.
		expect(isBigSpending(named('Small Favor'))).toBe(false);
		expect(isBigSpending(named('Luke Robinson'))).toBe(false);
		expect(isBigSpending(named('Lucky Dice'))).toBe(false);
		expect(isBigSpending(named('Leo De Luca'))).toBe(false);
		expect(isBigSpending(named('Name Your Price'))).toBe(true);
		// It can discount itself, but a deck without the engine pays it in full.
		expect(isBigSpending(named('Extensive Research'))).toBe(true);
		expect(isBigSpending(named('Veil of Thalarion'))).toBe(true);
		expect(isBigSpending(named('Damning Testimony'))).toBe(false);
		expect(isBigSpending(named('Prophetic'))).toBe(false);
		// Succeed By an investigation can use: on one, or general; not a Fight, nor an [combat] skill.
		expect(isInvestigationSucceedBy(named('Lockpicks'))).toBe(true);
		expect(isInvestigationSucceedBy(named('Daring Maneuver'))).toBe(true);
		expect(isInvestigationSucceedBy(named('Switchblade'))).toBe(false);
		expect(isInvestigationSucceedBy(named('Overpower'))).toBe(false);
		expect(isInvestigationSucceedBy(named('Pickpocketing'))).toBe(false);
		// Turns up a sought token more often; not one that only cancels or ignores it.
		for (const name of ['Olive McBride', 'Premonition', 'Curse of Aeons', 'Nkosi Mabati']) {
			expect(findsSkull(named(name)), name).toBe(true);
		}
		expect(findsSkull(named('Counterspell'))).toBe(false);
		expect(findsSkull(named('Defiance'))).toBe(false);
		// A skull among the symbols, not bless alone.
		expect(isSkullPayoff(named('Song of the Dead'))).toBe(true);
		expect(isSkullPayoff(named('Ritual Candles'))).toBe(true);
		expect(isSkullPayoff(named('Blessed Blade'))).toBe(false);
		expect(isSelfExhaustingAsset(named('Duke'))).toBe(true);
		expect(isSelfExhaustingAsset(named('Song of the Dead'))).toBe(false);
		// Can be defeated, not as an ally; or its uses renew, an ally too.
		for (const name of ['Leather Coat', 'Canteen', 'Venturer']) {
			expect(isExpendableAsset(named(name)), name).toBe(true);
		}
		expect(isExpendableAsset(named('Beat Cop'))).toBe(false);
		// Replenishes its uses each round; a mask only when something happens.
		expect(isExpendableAsset(named('Prophetic'))).toBe(false);
		expect(isExpendableAsset(named('Wolf Mask'))).toBe(true);
		for (const name of ["Schoffner's Catalogue", "Hunter's Instinct", 'Beat Cop']) {
			expect(isSelfDiscardingAsset(named(name)), name).toBe(true);
		}
		expect(isSelfDiscardingAsset(named('Canteen'))).toBe(false);
		// Health and sanity at least twice the cost.
		expect(isValueAlly(named('Hired Muscle'))).toBe(true);
		expect(isValueAlly(named('Beat Cop'))).toBe(false);
		expect(isValueAlly(named('Knight of Celephaïs'))).toBe(false);
		expect(isValueAlly(named('Guiding Spirit'))).toBe(true);
		expect(forcesElderSign(named('Seal of the Elder Sign'))).toBe(true);
		expect(forcesElderSign(named('The Codex of Ages'))).toBe(true);
		expect(forcesElderSign(named('Crystalline Elder Sign'))).toBe(false);
		// Through the card bonded to it, Evanescent Ascension.
		expect(forcesElderSign(named('Miracle Wish'))).toBe(true);
		expect(findsElderSign(named('Olive McBride'))).toBe(true);
		expect(findsElderSign(named('Crystalline Elder Sign'))).toBe(false);
		expect(isToughAsset(named('Key of Ys'))).toBe(true);
		expect(isToughAsset(named('Peter Sylvestre'))).toBe(true);
		expect(isToughAsset(named('Stray Cat'))).toBe(false);
		expect(preventsDefeat(named('Perseverance'))).toBe(true);
		expect(preventsDefeat(named('Dodge'))).toBe(true);
		expect(preventsDefeat(named('Fearless'))).toBe(false);
		// Cancels 1 horror of each attack it brings onto you.
		expect(preventsDefeat(named('"Get behind me!"'))).toBe(false);
		expect(hurtsYourself(named('Ward of Protection'))).toBe(true);
		expect(hurtsYourself(named('Perseverance'))).toBe(false);
		// Better the more hurt you are; not better while healthy.
		for (const name of ['Fight or Flight', 'Sacrificial Doll', 'Desperate Search', 'Rough']) {
			expect(hasTag('c-near-death')(named(name)), name).toBe(true);
		}
		expect(hasTag('c-near-death')(named('Anatomical Diagrams'))).toBe(false);
		// A result with no test. An effect in skill test timing is the test's, an automatic success
		// too; so is one waiting on a test's outcome.
		for (const name of ['Sneak Attack', 'Stray Cat', 'Lola Santiago', 'Lantern']) {
			expect(isTestless(named(name)), name).toBe(true);
		}
		for (const name of [
			'Cheap Shot',
			'Toe to Toe',
			'Belly of the Beast',
			'Stunning Blow',
			'"Look what I found!"'
		]) {
			expect(isTestless(named(name)), name).toBe(false);
		}
		// Double Team is support, with your agility.
		expect(hasTag('c-support')(named('Double Team'))).toBe(true);
		// Played with an action, or an [action] ability; not a Fast event nor a skill.
		expect(usesSpellAction(named('Shrivelling'))).toBe(true);
		expect(usesSpellAction(named('Ward of Protection'))).toBe(false);
		expect(usesSpellAction(named('Seal of the Elder Sign'))).toBe(false);
		// Health and sanity adding up to 4, a missing one counting 0.
		for (const name of ['Guard Dog', 'Bulletproof Vest', 'Beat Cop']) {
			expect(soaksFourOrMore(named(name)), name).toBe(true);
		}
		expect(soaksFourOrMore(named('Leather Coat'))).toBe(false);
		// Something of its own when defeated; not exiling itself.
		for (const name of ['Bodyguard', 'Brother Xavier', 'Decorated Skull']) {
			expect(paysOffDefeat(named(name)), name).toBe(true);
		}
		// The Rookie Cop with "When Rookie Cop is defeated" (another card shares the name).
		expect(paysOffDefeat(getAllCards().find((c) => c.code === '60157')!)).toBe(true);
		expect(paysOffDefeat(named('Leather Coat'))).toBe(false);
		expect(paysOffDefeat(named('Key of Ys'))).toBe(false);
		// An automatic evade as a test's result, not one with no test.
		for (const name of ['Polished Cane', 'Breaking and Entering', 'Stunning Blow', 'Cheap Shot']) {
			expect(hasTag('c-evade-consequence')(named(name)), name).toBe(true);
		}
		expect(hasTag('c-evade-consequence')(named('Stray Cat'))).toBe(false);
	});

	it('needs nothing of the card text', () => {
		const filters = [
			hasAction(BasicAction.Fight),
			eventWithAction(BasicAction.Evade),
			hasTag(...askedTags),
			healsDamage,
			healsHorror,
			isFastEvent,
			addsTwoCurses,
			isBigSpending,
			findsSkull,
			isSkullPayoff,
			isSelfExhaustingAsset,
			isExpendableAsset,
			isSelfDiscardingAsset,
			isInvestigationSucceedBy,
			placesOwnClue,
			isResourceTalent,
			isTarot
		];
		for (const c of canonPlayerCards()) {
			const stripped: Card = {
				...c,
				text: undefined,
				tags: undefined,
				fast: undefined,
				researched: undefined
			};
			for (const has of filters) expect(has(stripped), c.name).toBe(has(c));
		}
	});

	it('count a card as its latest taboo text only while the taboo list is counted', () => {
		const byCode = (code: string) => getAllCards().find((c) => c.code === code)!;
		// Wither: "a symbol token" under the taboo list; .35 Winchester: "a non-negative modifier". A
		// [bless] token is both, so Sister Mary takes them only with taboo.
		const wither = byCode('05157');
		const winchester = byCode('06195');
		try {
			countTaboo('regular');
			expect(anyForm(worksWithBless)(wither)).toBe(false);
			expect(anyForm(worksWithBless)(winchester)).toBe(false);
			countTaboo('both');
			expect(anyForm(worksWithBless)(wither)).toBe(true);
			expect(anyForm(worksWithBless)(winchester)).toBe(true);
			// The taboo form counts for every deck, like the printed one.
			expect(cardForms(wither).length).toBe(2);
			// A widget's card list follows the setting both ways, nothing kept from the other mode.
			const mary = () => INVESTIGATOR_RENDERERS.maryBless.cards!('07001');
			expect(mary().has('06195')).toBe(true);
			countTaboo('regular');
			expect(mary().has('06195')).toBe(false);
			countTaboo('both');
			expect(mary().has('06195')).toBe(true);
		} finally {
			countTaboo('regular');
		}
		expect(anyForm(worksWithBless)(wither)).toBe(false);
	});
});
