<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { type Campaign, getScenarioData, returnToCampaignOriginal } from '@5argon/arkham-kohaku';
	import { SectionSeparator, StandaloneModeInstructions } from '@5argon/arkham-life-ui';
	import type { Scenario } from '$lib/core/campaign';
	import * as m from '$lib/paraglide/messages.js';

	let { campaign, scenario }: { campaign: Campaign; scenario: Scenario } = $props();

	// What the campaign guide prints for playing this scenario on its own. A Return To scenario plays
	// with the ones of the scenario it revisits, which its campaign's data mostly carries already.
	const found = $derived.by(() => {
		const id = scenario.kohakuScenario;
		const original = returnToCampaignOriginal[campaign];
		const places: [Campaign, string][] = [[campaign, id]];
		if (original) places.push([original, getScenarioData(id).original ?? id]);
		for (const [where, scenarioId] of places) {
			const en = getCampaignLog(where)?.en;
			const sets = (en?.standaloneInstructions?.[scenarioId] ?? []).filter(
				(set) => !scenario.standaloneVersion || set.version === scenario.standaloneVersion
			);
			if (sets.length) {
				const versions = en?.standaloneChoices?.[`${scenarioId}.version`]?.options ?? {};
				return sets.map((set) => ({
					...set,
					version: set.version ? (versions[set.version] ?? set.version) : undefined
				}));
			}
		}
		return [];
	});
</script>

{#if found.length > 0}
	<div class="mx-auto mt-8 max-w-2xl">
		<SectionSeparator title={m.campaign_standalone_instructions()} />
		<div class="mt-3 space-y-3">
			{#each found as set (set.version ?? set.intro)}
				<StandaloneModeInstructions intro={set.intro} items={set.items} version={set.version} />
			{/each}
		</div>
	</div>
{/if}
