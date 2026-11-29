<!--
@component
The scenario a new Standalone Archive is for, in two tabs. Scenario Packs: the standalone products
by chapter; a pack with one scenario selects it, a pack with several (Guardians of the Abyss) asks
which. From Campaign: the campaign grid, then which of its scenarios was played in Standalone Mode.
`onSelect` gets the choice; the page creates the record.
-->
<script module lang="ts">
	export interface StandaloneSelection {
		source: 'pack' | 'campaign';
		/** campaign-data catalogue code to load — 'side' for a pack, host campaign code otherwise. */
		campaignCode: string;
		scenario: string;
		title: string;
	}
</script>

<script lang="ts">
	import { GraphicButton, Modal, SectionSeparator, Tabs } from '@5argon/arkham-life-ui';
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

	function pick(scenario: string, name: string) {
		modalOpen = false;
		onSelect({ source: modalSource, campaignCode: modalCampaignCode, scenario, title: name });
	}
</script>

<Tabs
	direction="horizontal"
	activeTabIndex={activeTab}
	onTabChange={(i) => (activeTab = i)}
	tabs={[{ label: m.archive_standalone_tab_packs() }, { label: m.archive_source_campaign() }]}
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
{:else}
	<p class="text-primary-500 mt-2 mb-2 text-sm">{m.archive_standalone_pick_campaign_help()}</p>
	<CampaignSelector showUnspecified={false} onSelect={(c) => c && clickCampaign(c)} />
{/if}

<Modal isOpen={modalOpen} onClose={() => (modalOpen = false)} title={modalTitle} maxWidth="sm">
	<p class="text-primary-500 mb-3 text-sm">{m.archive_standalone_pick_scenario()}</p>
	<div class="flex flex-col gap-2">
		{#each modalChoices as choice (choice.scenario)}
			<button
				type="button"
				class="border-primary-200 dark:border-primary-700 hover:bg-primary-100 dark:hover:bg-primary-800 flex items-center gap-2 rounded border px-3 py-2 text-left text-black dark:text-white"
				onclick={() => pick(choice.scenario, choice.name)}
			>
				<span class="text-primary-600 dark:text-primary-300 text-lg leading-none">
					<ScenarioSetIcon scenarioId={choice.scenario} />
				</span>
				{choice.name}
			</button>
		{/each}
	</div>
</Modal>
