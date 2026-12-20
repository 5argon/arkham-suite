<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import type { Scenario } from '@5argon/arkham-kohaku';
	import { achievementsForScenario } from '@5argon/arkham-campaign-data';
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import type { CampaignLogs } from '$lib/core/campaign';
	import AchievementListItem from './AchievementListItem.svelte';

	const { logs, scenario }: { logs: CampaignLogs; scenario: Scenario } = $props();

	const log = $derived(logs.log);
	const achievements = $derived.by(() => (log ? achievementsForScenario(log, scenario) : []));
</script>

{#if achievements.length > 0}
	<div class="mx-auto mt-8 max-w-2xl">
		<SectionSeparator title={m.campaign_achievements_you_can_earn_here()} />
		<ul class="mt-3 space-y-3">
			{#each achievements as a (a.def.id)}
				<AchievementListItem achievement={a} cardNames={logs.cardNames} {log} />
			{/each}
		</ul>
	</div>
{/if}
