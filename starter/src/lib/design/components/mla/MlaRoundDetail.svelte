<!--
@component
What a round asks for: its scenario, the box to play it, the deck limits and how it scores.
-->
<script lang="ts">
	import { ArkhamIcon, ProductIcon } from '@5argon/arkham-icon';
	import { u as stringUtils } from '@5argon/arkham-string';

	import { mlaClassColor } from '$lib/mla';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale } from '$lib/paraglide/runtime.js';
	import type { MlaRoundView } from '$lib/server/mla';

	interface Props {
		round: MlaRoundView;
		/**
		 * How often a class challenge can score, said once under every round's class challenges.
		 */
		classChallengeNote: string;
	}

	const { round, classChallengeNote }: Props = $props();

	const timeLimit = $derived.by(() => {
		const minutes = round.timeLimitMinutes;
		if (minutes === undefined) return undefined;
		return minutes % 60 === 0
			? m.mla_time_limit_hours({ hours: minutes / 60 })
			: m.mla_time_limit_minutes({ minutes });
	});

	const tiebreakers = $derived(
		round.tiebreakers.length > 0
			? m.mla_tiebreakers({
					list: new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(round.tiebreakers)
				})
			: undefined
	);
</script>

<div
	class="border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-100 mx-auto my-3 max-w-3xl border p-4"
>
	<div class="heading mb-1 text-2xl">{round.scenarioName}</div>
	<div class="text-primary-600 dark:text-primary-400 mb-3 text-sm">{round.name}</div>

	<dl class="facts mb-4 text-sm">
		{#if round.product}
			<dt>{m.mla_box_needed()}</dt>
			<dd class="flex items-baseline gap-1">
				<span class="shrink-0"><ProductIcon product={round.product} /></span>
				<span>{stringUtils.productName(round.product)}</span>
			</dd>
		{/if}
		<dt>{m.mla_experience()}</dt>
		<dd>{m.mla_experience_value({ xp: round.xp })}</dd>
		{#if timeLimit}
			<dt>{m.mla_time_limit()}</dt>
			<dd>{timeLimit}</dd>
		{/if}
	</dl>

	<div class="heading border-primary-300 dark:border-primary-700 mb-2 border-b text-lg">
		{m.mla_scoring()}
	</div>
	<dl class="metrics text-sm">
		{#each round.metrics as metric (metric.id)}
			<dt class="font-bold">{metric.name}</dt>
			<dd>
				{#if metric.secretName}
					<span class="font-bold">{metric.secretName}:</span>
				{/if}
				{metric.description}
				{#if metric.classChallenges}
					<ul class="mt-1 space-y-1">
						{#each metric.classChallenges as challenge (challenge.cardClass)}
							<li class="flex items-start gap-2">
								<span
									class="flex w-4 shrink-0 justify-center"
									style:color={mlaClassColor(challenge.cardClass, 600)}
								>
									<ArkhamIcon icon={`[${challenge.cardClass}]`} />
								</span>
								<span>{challenge.text}</span>
							</li>
						{/each}
					</ul>
					<div class="text-primary-600 dark:text-primary-400 mt-1">{classChallengeNote}</div>
				{/if}
			</dd>
		{/each}
	</dl>

	{#if tiebreakers}
		<p class="mt-3 text-sm">{tiebreakers}</p>
	{/if}

	{#if round.cardChanges.length > 0}
		<div class="heading border-primary-300 dark:border-primary-700 mt-4 mb-2 border-b text-lg">
			{m.mla_card_changes()}
		</div>
		<ul class="list-disc pl-5 text-sm">
			{#each round.cardChanges as change (change)}
				<li>{change}</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.heading {
		font-family: 'Heading';
	}

	.facts,
	.metrics {
		display: grid;
		grid-template-columns: max-content 1fr;
		column-gap: 1rem;
		row-gap: 0.5rem;
	}

	@media (max-width: 480px) {
		.metrics {
			grid-template-columns: 1fr;
			row-gap: 0.15rem;
		}

		.metrics dd {
			margin-bottom: 0.5rem;
		}
	}
</style>
