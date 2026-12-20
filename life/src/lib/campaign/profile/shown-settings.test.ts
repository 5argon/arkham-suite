import { describe, expect, it } from 'vitest';
import { homeNav } from '$lib/components/profile/_framework/profile-nav';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { full } from './widget-def';
import {
	DEFAULT_PROFILE_SETTINGS,
	freshDefaultPanes,
	resolveProfileSettings,
	shownSettings,
	type ProfileSettings
} from './profile-settings';

/** An owner who customized their pages and turned on campaign-only modes. */
function stored(): ProfileSettings {
	return {
		...resolveProfileSettings(structuredClone(DEFAULT_PROFILE_SETTINGS)),
		logOnly: true,
		campaignLogOnly: { tsk: true },
		showPlayerCards: false,
		showInvestigators: false,
		pageLayouts: { ...freshDefaultPanes(), home: [full('playerCardUsage')] }
	};
}

const RELEASE = { playerCardsOnly: true, widgetEditing: false, majorLeagueArkham: false };
const FULL = { playerCardsOnly: false, widgetEditing: true, majorLeagueArkham: true };

describe('shownSettings', () => {
	it('shows a full build the stored settings as they are', () => {
		const s = stored();
		expect(shownSettings(s, FULL)).toBe(s);
	});

	it('hides campaigns and their log-only modes in a player-cards-only build', () => {
		const shown = shownSettings(stored(), { ...FULL, playerCardsOnly: true });
		expect(shown.showCampaigns).toBe(false);
		expect(shown.showPlayerCards).toBe(true);
		expect(shown.showInvestigators).toBe(true);
		expect(shown.logOnly).toBe(false);
		expect(shown.campaignLogOnly).toEqual({});
	});

	it('holds every page to its default layout without widget editing', () => {
		const shown = shownSettings(stored(), { ...FULL, widgetEditing: false });
		expect(shown.pageLayouts.home).toEqual(freshDefaultPanes().home);
		expect(shown.campaignLogOnly).toEqual({});
		expect(shown.logOnly).toBe(true);
	});

	it('hides Major League Arkham in a build without it, keeping the stored setting', () => {
		const s = { ...stored(), showMajorLeagueArkham: true };
		expect(shownSettings(s, FULL).showMajorLeagueArkham).toBe(true);
		expect(shownSettings(s, { ...FULL, majorLeagueArkham: false }).showMajorLeagueArkham).toBe(
			false
		);
		expect(s.showMajorLeagueArkham).toBe(true);
	});

	it('hides campaigns for a viewer who hides them, keeping the player cards as compiled', () => {
		const shown = shownSettings(stored(), FULL, { hideCampaigns: true });
		expect(shown.showCampaigns).toBe(false);
		expect(shown.showPlayerCards).toBe(false);
		expect(shown.showInvestigators).toBe(false);
		expect(shown.logOnly).toBe(false);
		expect(shown.campaignLogOnly).toEqual({});
		const cards = shownSettings({ ...stored(), showPlayerCards: true }, FULL, {
			hideCampaigns: true
		});
		expect(cards.showPlayerCards).toBe(true);
	});

	it('never changes the stored settings', () => {
		const s = stored();
		const before = structuredClone(s);
		shownSettings(s, RELEASE);
		expect(s).toEqual(before);
	});
});

describe('profile sections in a player-cards-only build', () => {
	const payload = (settings: ProfileSettings, standalones: unknown[] = []) =>
		({ settings, standalones, majorLeagueArkham: [] }) as unknown as ProfilePayload;

	it('keeps Campaigns and Standalones as teasers', () => {
		const settings = shownSettings(stored(), RELEASE);
		const [group] = homeNav(payload(settings), '/p/private/X', true);
		expect(group.links.map((l) => [l.href, l.comingSoon === true])).toEqual([
			['/p/private/X/cards', false],
			['/p/private/X/investigators', false],
			['/p/private/X/campaigns', true],
			['/p/private/X/standalones', true]
		]);
	});

	it('shows a full build the sections its settings allow', () => {
		const settings = { ...stored(), showPlayerCards: true, showInvestigators: true };
		const [group] = homeNav(payload(settings), '/p/private/X', false);
		expect(group.links.map((l) => l.href)).toEqual([
			'/p/private/X/cards',
			'/p/private/X/investigators',
			'/p/private/X/campaigns'
		]);
		expect(group.links.some((l) => l.comingSoon)).toBe(false);
		// Investigators without the player cards, as for investigator-only decks.
		const investigators = { ...stored(), showInvestigators: true };
		expect(
			homeNav(payload(investigators), '/p/private/X', false)[0].links.map((l) => l.href)
		).toEqual(['/p/private/X/investigators', '/p/private/X/campaigns']);
	});
});
