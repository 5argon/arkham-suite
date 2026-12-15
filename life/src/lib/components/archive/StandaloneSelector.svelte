<!--
@component
The scenario a new Standalone Archive is for, in three tabs. Scenario Packs: the standalone products
by chapter; a pack with one scenario selects it, a pack with several (Guardians of the Abyss) asks
which. From Campaign: the campaign grid, then which of its scenarios was played in Standalone Mode.
Major League Arkham (in a build with it): a season's rounds, each selecting its scenario at the
season's difficulty and chaos bag, as an MLA run.
`onSelect` gets the choice; the page creates the record.
-->
<script module lang="ts">
	import type { Difficulty } from '$lib/database/document';

	export interface StandaloneSelection {
		source: 'pack' | 'campaign';
		/** campaign-data catalogue code to load — 'side' for a pack, host campaign code otherwise. */
		campaignCode: string;
		scenario: string;
		title: string;
		difficulty?: Difficulty;
		majorLeagueArkham?: { season: number; match: string };
		chaosBag?: Record<string, number>;
	}
</script>

<script lang="ts">
	import { Button, GraphicButton, Modal, SectionSeparator, Tabs } from '@5argon/arkham-life-ui';
	import {
		type Campaign,
		type Product,
		productStandaloneChapterOne,
		productChapterTwoScenarioPacks,
		productStandaloneScenarios,
		color
	} from '@5argon/arkham-kohaku';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { u } from '@5argon/arkham-string';
	import { standaloneScenarios } from '@5argon/arkham-campaign-data';
	import * as m from '$lib/paraglide/messages.js';
	import { campaignPlayableScenarios } from '$lib/campaign/utils/standalone-scenarios';
	import { mlaChaosBag, mlaRunTitle, type MlaRound } from '$lib/campaign/mla/mla-rounds';
	import { mlaSeason } from '@5argon/arkham-mla';
	import MlaRoundSelector from './MlaRoundSelector.svelte';
	import { majorLeagueArkham } from '$lib/features';
	import { ScenarioSetIcon } from '$lib/components/profile/_primitives';
	import CampaignSelector from './CampaignSelector.svelte';

	const { onSelect }: { onSelect: (selection: StandaloneSelection) => void } = $props();

	let activeTab = $state(0);

	// Display names for pack scenarios come from the `side` catalogue.
	const packScenarioName = new Map(standaloneScenarios().map((s) => [s.scenario, s.name]));
	function packName(scenario: string): string {
		return packScenarioName.get(scenario) ?? scenario;
	}

	const packSections = [
		{ title: m.archive_chapter_one(), products: productStandaloneChapterOne },
		{ title: m.archive_chapter_two(), products: productChapterTwoScenarioPacks }
	].filter((section) => section.products.length > 0);

	// ─── Scenario-pick modal (multi-scenario packs + campaigns) ──────────────────
	let modalOpen = $state(false);
	let modalTitle = $state('');
	let modalChoices = $state<{ scenario: string; name: string }[]>([]);
	let modalSource = $state<'pack' | 'campaign'>('pack');
	let modalCampaignCode = $state('side');

	function openModal(
		title: string,
		choices: { scenario: string; name: string }[],
		source: 'pack' | 'campaign',
		campaignCode: string
	) {
		modalTitle = title;
		modalChoices = choices;
		modalSource = source;
		modalCampaignCode = campaignCode;
		modalOpen = true;
	}

	function clickPack(product: Product) {
		const scenarios = productStandaloneScenarios(product);
		if (scenarios.length === 1) {
			onSelect({
				source: 'pack',
				campaignCode: 'side',
				scenario: scenarios[0],
				title: packName(scenarios[0])
			});
			return;
		}
		openModal(
			u.productName(product),
			scenarios.map((s) => ({ scenario: s, name: packName(s) })),
			'pack',
			'side'
		);
	}

	function clickCampaign(campaign: Campaign) {
		openModal(u.campaignName(campaign), campaignPlayableScenarios(campaign), 'campaign', campaign);
	}

	function pickMla(round: MlaRound) {
		onSelect({
			source: round.source,
			campaignCode: round.campaignCode,
			scenario: round.scenario,
			title: mlaRunTitle(round),
			difficulty: mlaSeason(round.season)?.db.difficulty,
			majorLeagueArkham: { season: round.season, match: round.match },
			chaosBag: mlaChaosBag(round) ?? undefined
		});
	}

	function pick(scenario: string, name: string) {
		modalOpen = false;
		onSelect({ source: modalSource, campaignCode: modalCampaignCode, scenario, title: name });
	}
</script>

<Tabs
	direction="horizontal"
	activeTabIndex={activeTab}
	onTabChange={(i) => (activeTab = i)}
	tabs={[
		{ label: m.archive_standalone_tab_packs() },
		{ label: m.archive_source_campaign() },
		...(majorLeagueArkham ? [{ label: m.archive_standalone_tab_mla() }] : [])
	]}
/>

{#if activeTab === 0}
	{#each packSections as section (section.title)}
		<SectionSeparator title={section.title} />
		<div class="my-2 flex flex-wrap justify-center gap-1">
			{#each section.products as product (product)}
				<GraphicButton
					text={u.productName(product)}
					graphic={`/image/product/${product}.webp`}
					accentColor={color.getColor(color.productToColors(product), 950, false)}
					small
					onClick={() => clickPack(product)}
				>
					<ProductIcon {product} />
				</GraphicButton>
			{/each}
		</div>
	{/each}
{:else if activeTab === 1}
	<CampaignSelector showUnspecified={false} onSelect={(c) => c && clickCampaign(c)} />
{:else}
	<MlaRoundSelector onSelect={pickMla} />
{/if}

<Modal isOpen={modalOpen} onClose={() => (modalOpen = false)} title={modalTitle} maxWidth="sm">
	<div class="flex flex-col gap-2">
		{#each modalChoices as choice (choice.scenario)}
			<Button label={choice.name} fullWidth onClick={() => pick(choice.scenario, choice.name)}>
				{#snippet mark()}
					<span class="text-primary-600 dark:text-primary-300 text-lg leading-none">
						<ScenarioSetIcon scenarioId={choice.scenario} />
					</span>
				{/snippet}
			</Button>
		{/each}
	</div>
</Modal>
