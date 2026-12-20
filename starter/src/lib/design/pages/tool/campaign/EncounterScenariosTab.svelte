<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import type { Campaign, CampaignLogs } from '$lib/core/campaign';
	import { Button, Dropdown, FaIconType, FormLabelWithHelp } from '@5argon/arkham-life-ui';

	import { findUniqueScenarios, makeLongScenarioName } from './campaign-analyze';
	import { Campaign as KohakuCampaign } from '@5argon/arkham-kohaku';
	import SetupReferenceCardFront from './SetupReferenceCardFront.svelte';
	import ScenarioAchievements from './ScenarioAchievements.svelte';
	import ScenarioRefractions from './ScenarioRefractions.svelte';
	import ScenarioStandaloneInstructions from './ScenarioStandaloneInstructions.svelte';
	import { fly } from 'svelte/transition';

	let {
		campaign,
		kohakuCampaign,
		logs,
		showSetCount = false,
		dropdownIndex = 0,
		onDropdownIndexChanged = (n: number) => {
			dropdownIndex = n;
		}
	}: {
		campaign: Campaign;
		kohakuCampaign: KohakuCampaign;
		logs: CampaignLogs;
		showSetCount?: boolean;
		dropdownIndex?: number;
		onDropdownIndexChanged?: (n: number) => void;
	} = $props();

	let selectedScenarioIndex = $derived(dropdownIndex);
	let scenarios = $derived(findUniqueScenarios(campaign));
	let selectedScenario = $derived(scenarios[selectedScenarioIndex]);

	let dropdownOptions = $derived(
		scenarios.map((s, i) => ({
			value: i,
			label: makeLongScenarioName(s)
		}))
	);
</script>

<div class="flex items-center justify-center gap-4 mb-4">
	<FormLabelWithHelp label="">
		<div in:fly|global={{ x: 10, duration: 200, delay: 80 }}>
			<Button
				disabled={selectedScenarioIndex === 0}
				hideLabel
				icon={FaIconType.ArrowLeftBordered}
				label={m.campaign_previous_scenario()}
				onClick={() => {
					onDropdownIndexChanged(selectedScenarioIndex - 1);
				}}
			/>
		</div>
	</FormLabelWithHelp>
	<div in:fly|global={{ y: -10, duration: 200 }}>
		<Dropdown
			label={m.campaign_select_scenario()}
			name="scenarios"
			onchange={(value) => onDropdownIndexChanged(value)}
			options={dropdownOptions}
			value={selectedScenarioIndex}
		/>
	</div>
	<FormLabelWithHelp label="">
		<div in:fly|global={{ x: -10, duration: 200, delay: 80 }}>
			<Button
				disabled={selectedScenarioIndex === scenarios.length - 1}
				hideLabel
				icon={FaIconType.ArrowRightBordered}
				label={m.campaign_next_scenario()}
				onClick={() => {
					onDropdownIndexChanged(selectedScenarioIndex + 1);
				}}
			/>
		</div>
	</FormLabelWithHelp>
</div>

<SetupReferenceCardFront campaign={kohakuCampaign} scenario={selectedScenario} {showSetCount} />

{#if selectedScenario}
	<ScenarioStandaloneInstructions {logs} scenario={selectedScenario} />
	<ScenarioAchievements {logs} scenario={selectedScenario.kohakuScenario} />
	<ScenarioRefractions campaign={kohakuCampaign} scenario={selectedScenario} />
{/if}
