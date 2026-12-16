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
			image: '/image/widget/campaign/tdc/alien-glyph-wall.webp',
			fullWidth: true
		},
		{ id: 'tdcFold', slug: 'the-fold', label: m.widget_tdc_fold },
		{ id: 'tdcArtifacts', slug: 'eldritch-artifacts', label: m.widget_tdc_artifacts },
		{ id: 'tdcTasks', slug: 'tasks', label: m.widget_tdc_tasks },
		{
			id: 'tdcOneLastJob',
			slug: 'one-last-job',
			scenario: 'one_last_job',
			image: '/image/widget/campaign/tdc/one-last-job.webp'
		},
		{
			id: 'tdcWesternWall',
			slug: 'the-western-wall',
			scenario: 'the_western_wall',
			image: '/image/widget/campaign/tdc/the-western-wall.webp'
		},
		{
			id: 'tdcDrownedQuarter',
			slug: 'the-drowned-quarter',
			scenario: 'the_drowned_quarter',
			image: '/image/widget/campaign/tdc/the-drowned-quarter.webp'
		},
		{
			id: 'tdcApiary',
			slug: 'the-apiary',
			scenario: 'the_apiary',
			image: '/image/widget/campaign/tdc/the-apiary.webp'
		},
		{
			id: 'tdcGrandVault',
			slug: 'the-grand-vault',
			scenario: 'the_grand_vault',
			image: '/image/widget/campaign/tdc/the-grand-vault.webp'
		},
		{
			id: 'tdcCourtOfAncients',
			slug: 'court-of-the-ancients',
			scenario: 'court_of_the_ancients',
			image: '/image/widget/campaign/tdc/court-of-the-ancients.webp'
		},
		{
			id: 'tdcObsidianCanyons',
			slug: 'obsidian-canyons',
			scenario: 'obsidian_canyons',
			image: '/image/widget/campaign/tdc/obsidian-canyons.webp'
		},
		{
			id: 'tdcSepulchre',
			slug: 'sepulchre-of-the-sleeper',
			scenario: 'sepulchre_of_the_sleeper',
			image: '/image/widget/campaign/tdc/sepulchre-of-the-sleeper.webp'
		},
		// Part II holds the finale's resolutions; the widget covers both parts.
		{
			id: 'tdcDoom',
			slug: 'the-doom-of-arkham',
			scenario: 'the_doom_of_arkham_part_2',
			label: () => scenarioName('tdc', 'the_doom_of_arkham'),
			image: '/image/widget/campaign/tdc/the-doom-of-arkham.webp',
			fullWidth: true
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		full('campaignRefractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('tdcGlyphWall'),
		full('tdcArtifacts'),
		full('tdcTasks'),
		// The scenarios in campaign order.
		split('tdcOneLastJob', 'tdcFold'),
		split('tdcWesternWall', 'tdcDrownedQuarter'),
		split('tdcApiary', 'tdcGrandVault'),
		split('tdcCourtOfAncients', 'tdcObsidianCanyons'),
		full('tdcSepulchre'),
		full('tdcDoom'),
		full('achievements')
	]
);
