import { describe, expect, it } from 'vitest';
import { match as profileScope } from './profileScope.ts';
import { match as playerClass } from './playerClass.ts';
import { match as cardSection } from './cardSection.ts';
import { match as campaignSlug } from './campaignSlug.ts';
import { match as investigatorSlug } from './investigatorSlug.ts';
import { match as investigatorStat } from './investigatorStat.ts';
import { match as mlaSeason } from './mlaSeason.ts';
import { match as standaloneScenario } from './standaloneScenario.ts';

// The route matchers decide which URLs under the profile tree exist.
describe('profile route matchers', () => {
	it('profileScope matches only the scope words', () => {
		expect(profileScope('private')).toBe(true);
		expect(profileScope('opened')).toBe(true);
		expect(profileScope('gd')).toBe(true);
		expect(profileScope('dr')).toBe(true);
		expect(profileScope('someone')).toBe(false);
	});

	it('playerClass matches CardClass slugs only', () => {
		expect(playerClass('guardian')).toBe(true);
		expect(playerClass('seeker')).toBe(true);
		expect(playerClass('neutral')).toBe(true);
		expect(playerClass('bogus')).toBe(false);
		expect(playerClass('asset')).toBe(false); // a card type, not a class
	});

	it('cardSection matches a card-type sub-page OR a class', () => {
		for (const s of [
			'core',
			'asset',
			'event',
			'skill',
			'keyword',
			'trait',
			'level',
			'function',
			'extra',
			'illustrator',
			'multi-class'
		]) {
			expect(cardSection(s)).toBe(true);
		}
		// classes also live under cards/
		expect(cardSection('guardian')).toBe(true);
		// anything else 404s
		expect(cardSection('bogus')).toBe(false);
		expect(cardSection('customize')).toBe(false); // reserved literal child, not a section
	});

	it('investigatorSlug matches a card code, never a class', () => {
		expect(investigatorSlug('01001')).toBe(true);
		expect(investigatorSlug('10016a')).toBe(true);
		expect(investigatorSlug('guardian')).toBe(false);
		expect(investigatorSlug('roland-banks')).toBe(false);
		expect(investigatorSlug('0100')).toBe(false);
	});

	it('investigatorStat matches a skill or other, which no class or code is', () => {
		for (const s of ['willpower', 'intellect', 'combat', 'agility', 'other']) {
			expect(investigatorStat(s)).toBe(true);
			expect(playerClass(s) || investigatorSlug(s)).toBe(false);
		}
		expect(investigatorStat('health')).toBe(false);
	});

	it('campaignSlug matches known campaign slugs only', () => {
		expect(campaignSlug('tsk')).toBe(true);
		expect(campaignSlug('eote')).toBe(true);
		expect(campaignSlug('notacampaign')).toBe(false);
	});

	it('standaloneScenario matches a standalone scenario written with hyphens only', () => {
		expect(standaloneScenario('traces-to-nowhere')).toBe(true);
		expect(standaloneScenario('traces_to_nowhere')).toBe(false);
		expect(standaloneScenario('ttn')).toBe(false);
	});

	it('mlaSeason matches s and a season number', () => {
		expect(mlaSeason('s1')).toBe(true);
		expect(mlaSeason('s12')).toBe(true);
		expect(mlaSeason('s0')).toBe(false);
		expect(mlaSeason('1')).toBe(false);
		expect(mlaSeason('season-1')).toBe(false);
	});
});
