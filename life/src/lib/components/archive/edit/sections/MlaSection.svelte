<!--
@component
An MLA run's score: what each scoring metric counted, a tick for a yes or no and a counter
otherwise, each saved as points as it changes, and the final score they add up to.
-->
<script lang="ts">
	import { Checkbox, Stepper } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import {
		mlaMetricCount,
		mlaMetrics,
		mlaRound,
		mlaSeasonName,
		type MlaMetricInfo
	} from '$lib/campaign/mla/mla-rounds';
	import ListTable from '$lib/components/ListTable.svelte';
	import { TABLE_CELL, TABLE_HEAD, TABLE_ROW } from '$lib/components/list-table';
	import { databaseStore } from '$lib/database/database.svelte';
	import { mlaRunScore, type StandaloneMla } from '$lib/database/document';

	const { recordId, mla }: { recordId: string; mla: StandaloneMla } = $props();

	const round = $derived(mlaRound(mla.season, mla.match));
	const metrics = $derived(mlaMetrics(mla.season, mla.match));
	const score = $derived(mlaRunScore(mla));

	function setCount(metric: MlaMetricInfo, count: number) {
		databaseStore.updateStandaloneMla(recordId, {
			metric: metric.id,
			points: count * metric.pointsEach
		});
	}
</script>

<div class="space-y-4">
	{#if round}
		<p class="text-primary-700 dark:text-primary-300">
			{m.archive_mla_round({ season: mlaSeasonName(mla.season), round: round.name })}
			<span class="text-primary-500">· {round.scenarioName}</span>
		</p>
	{/if}

	<div class="space-y-2">
		<ListTable>
			{#snippet head()}
				<th class={TABLE_HEAD}>{m.archive_mla_metric()}</th>
				<th class="{TABLE_HEAD} text-center">{m.archive_mla_counted()}</th>
				<th class="{TABLE_HEAD} text-right">{m.archive_mla_points()}</th>
			{/snippet}
			{#each metrics as metric (metric.id)}
				{@const count = mlaMetricCount(metric, mla.points[metric.id])}
				<tr class={TABLE_ROW}>
					<th scope="row" class="{TABLE_CELL} text-left font-normal whitespace-normal!">
						<span class="text-primary-800 dark:text-primary-100">{metric.name}</span>
						<span class="text-primary-500 block text-xs">{metric.description}</span>
					</th>
					<td class="{TABLE_CELL} text-center">
						{#if metric.maxCount === 1}
							<Checkbox
								small
								hideLabel
								label={metric.name}
								checked={count > 0}
								onChange={() => setCount(metric, count > 0 ? 0 : 1)}
							/>
						{:else}
							<Stepper
								small
								label={metric.name}
								value={count}
								max={metric.maxCount ?? undefined}
								onChange={(n) => setCount(metric, n)}
							/>
						{/if}
					</td>
					<td class="{TABLE_CELL} text-primary-600 dark:text-primary-300 text-right tabular-nums">
						{count * metric.pointsEach}
					</td>
				</tr>
			{/each}
			<tr class={TABLE_ROW}>
				<th scope="row" class="{TABLE_CELL} text-left font-semibold text-black dark:text-white">
					{m.archive_mla_score()}
				</th>
				<td class={TABLE_CELL}></td>
				<td
					class="{TABLE_CELL} text-right text-base font-semibold text-black tabular-nums dark:text-white"
				>
					{score}
				</td>
			</tr>
		</ListTable>
	</div>
</div>
