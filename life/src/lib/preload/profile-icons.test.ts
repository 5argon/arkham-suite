import {
	availableCampaignLogCodes,
	getCampaignLog,
	playableScenarios
} from '@5argon/arkham-campaign-data';
import { encounterSetIcons } from '@5argon/arkham-life-ui';
import { describe, expect, it } from 'vitest';
import { WIDGET_CATALOGUE } from '$lib/campaign/profile/profile-widgets';
import { challengeRemixSet } from '$lib/campaign/standalones/standalone-product';
import { scenarioIconSet } from '$lib/components/profile/_primitives/ScenarioSetIcon.svelte';
import { profileIcons, scenarioSets } from './profile-icons';

describe('the icons readied for profile pages', () => {
	const sets = scenarioSets();

	it('have the icon of every scenario recorded, and of those a challenge remixes', () => {
		for (const code of availableCampaignLogCodes())
			for (const id of playableScenarios(getCampaignLog(code)!))
				for (const set of [scenarioIconSet(id), challengeRemixSet(code, id)])
					if (set) expect(sets, id).toContain(set);
	});

	it('have the icon of every scenario a widget is about', () => {
		for (const w of WIDGET_CATALOGUE) {
			const set = w.scenario ? scenarioIconSet(w.scenario) : null;
			if (set) expect(sets, w.id).toContain(set);
		}
	});

	it('leave out encounter sets that stand for no scenario, and all of them without campaigns', () => {
		expect(sets.size).toBeLessThan(Object.keys(encounterSetIcons).length);
		expect(profileIcons(true).length - profileIcons(false).length).toBe(sets.size);
	});
});
