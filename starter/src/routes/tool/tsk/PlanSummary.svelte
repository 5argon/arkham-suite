<script lang="ts">
	import { ChaosTokenIcon } from '@5argon/arkham-icon';
	import { ChaosToken } from '@5argon/arkham-kohaku';
	import { bearerIsInvestigator, type PlanTrajectory } from '@5argon/arkham-tsk-solver';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioIcons from './ScenarioIcons.svelte';
	import { epilogueLabel, judgmentLabel, scenarioIconItems } from './helpers';

	let { trajectory }: { trajectory: PlanTrajectory } = $props();
	const fs = $derived(trajectory.finalState);
	const finale = $derived(trajectory.finale);
	const keyCount = $derived(
		[...fs.keys.entries()].filter(([, b]) => bearerIsInvestigator(b)).length
	);
</script>

<div class="flex flex-col gap-3 rounded-lg border border-primary-200 dark:border-primary-800 p-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="text-xl text-primary-900 dark:text-primary-100">
			{m.tool_tsk_summary_scenarios_time({ count: trajectory.scenarioCount, time: fs.timePassed })}
		</div>
		{#if trajectory.steps.length}<ScenarioIcons
				items={scenarioIconItems(trajectory.steps)}
				size="1.6rem"
			/>{/if}
	</div>

	<div class="flex flex-wrap gap-2 text-sm text-primary-800 dark:text-primary-200">
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_time_spent()}
		>
			<i class="fa-solid fa-clock text-primary-400"></i>{fs.timePassed}
		</span>
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_keys_held()}
		>
			<i class="fa-solid fa-key text-secondary-500"></i>{keyCount}
		</span>
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_min_guaranteed_xp()}
		>
			<i class="fa-solid fa-star text-secondary-500"></i>{m.tool_tsk_min_xp({ count: fs.xpBonus })}
		</span>
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_foundation_trust_feeds_epilogue()}
		>
			<span class="flex text-base"
				><ChaosTokenIcon chaosToken={ChaosToken.TokenTablet} noColor /></span
			>{m.tool_tsk_trust_short({ count: finale.trust })}
		</span>
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_cell_deception_feeds_epilogue()}
		>
			<span class="flex text-base"
				><ChaosTokenIcon chaosToken={ChaosToken.TokenElderThing} noColor /></span
			>{m.tool_tsk_deception_short({ count: finale.deception })}
		</span>
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_predicted_coterie_judgment()}
		>
			<i class="fa-solid fa-gavel text-primary-400"></i>{judgmentLabel(finale.judgment)}
		</span>
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_predicted_epilogue()}
		>
			<i class="fa-solid fa-flag-checkered text-primary-400"></i>{epilogueLabel(finale.epilogue)}
		</span>
		<span
			class="flex items-center gap-1.5 rounded border border-primary-100 dark:border-primary-800 px-2.5 py-1"
			title={m.tool_tsk_chaos_bag()}
		>
			{m.tool_tsk_bag()}
			<span class="flex text-base"
				><ChaosTokenIcon chaosToken={ChaosToken.TokenTablet} sealed noColor /></span
			>{fs.tablet}
			<span class="flex text-base"
				><ChaosTokenIcon chaosToken={ChaosToken.TokenElderThing} sealed noColor /></span
			>{fs.elderThing}
		</span>
	</div>

	{#if trajectory.keyTheftRisk}
		<div
			class="flex items-start gap-2 rounded bg-survivor-50 dark:bg-survivor-950/30 p-2 text-xs text-survivor-700 dark:text-survivor-300"
		>
			<i class="fa-solid fa-triangle-exclamation mt-0.5"></i>
			<span
				>{m.tool_tsk_key_theft_risk()}
				{#if trajectory.keyRecoveryAvailable}<b>{m.tool_tsk_key_theft_recoverable()}</b
					>{:else}{m.tool_tsk_key_theft_not_recovered_before_not()}
					<b>{m.tool_tsk_key_theft_not_recovered_not()}</b>
					{m.tool_tsk_key_theft_not_recovered_after_not()}{/if}</span
			>
		</div>
	{/if}
</div>
