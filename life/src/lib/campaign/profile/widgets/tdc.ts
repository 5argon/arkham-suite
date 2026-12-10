import { scenarioName } from '$lib/campaign/records/campaign-log-source';
import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tdc',
	[
		{
			id: 'tdcGlyphWall',
			slug: 'alien-glyph-wall',
			label: m.widget_tdc_glyph_wall,
			fullWidth: true
		},
		{ id: 'tdcFold', slug: 'the-fold', label: m.widget_tdc_fold },
		{ id: 'tdcArtifacts', slug: 'eldritch-artifacts', label: m.widget_tdc_artifacts },
		{ id: 'tdcTasks', slug: 'side-tasks', label: m.widget_tdc_tasks },
		{ id: 'tdcOneLastJob', slug: 'one-last-job', scenario: 'one_last_job' },
		{ id: 'tdcWesternWall', slug: 'the-western-wall', scenario: 'the_western_wall' },
		{ id: 'tdcDrownedQuarter', slug: 'the-drowned-quarter', scenario: 'the_drowned_quarter' },
		{ id: 'tdcApiary', slug: 'the-apiary', scenario: 'the_apiary' },
		{ id: 'tdcGrandVault', slug: 'the-grand-vault', scenario: 'the_grand_vault' },
		{ id: 'tdcCourtOfAncients', slug: 'court-of-the-ancients', scenario: 'court_of_the_ancients' },
		{ id: 'tdcObsidianCanyons', slug: 'obsidian-canyons', scenario: 'obsidian_canyons' },
		{
			id: 'tdcSepulchre',
			slug: 'sepulchre-of-the-sleeper',
			scenario: 'sepulchre_of_the_sleeper',
			guide: '/guides/profiles/widgets/tdc#sepulchre-of-the-sleeper'
		},
		// Part II holds the finale's resolutions; the widget covers both parts.
		{
			id: 'tdcDoom',
			slug: 'the-doom-of-arkham',
			scenario: 'the_doom_of_arkham_part_2',
			label: () => scenarioName('tdc', 'the_doom_of_arkham'),
			fullWidth: true
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('tdcGlyphWall'),
		full('tdcArtifacts'),
		// In campaign order: the side tasks are taken after One Last Job, then the expedition sets out.
		split('tdcOneLastJob', 'tdcTasks'),
		split('tdcFold', 'tdcWesternWall'),
		split('tdcDrownedQuarter', 'tdcApiary'),
		split('tdcGrandVault', 'tdcCourtOfAncients'),
		split('tdcObsidianCanyons', 'tdcSepulchre'),
		full('tdcDoom'),
		full('achievements')
	]
);
