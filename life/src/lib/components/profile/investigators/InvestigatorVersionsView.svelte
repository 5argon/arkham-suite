<!-- @component The parallel sides and deckbuilding choices an investigator was played with; a deck with both parallel sides counts for the front and for the back. A side's scan opens its card large. -->
<script lang="ts">
	import {
		CardMagnifiedModal,
		getCardBackImagePath,
		getCardImagePath
	} from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import { choiceCounts, type ChoiceSet } from '$lib/campaign/decks/deck-choices';
	import { deckOptionsLabel } from '$lib/campaign/decks/deck-views';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import {
		BIG_NUMBER,
		COUNT_ZERO,
		SectionLabel,
		StatNumbers,
		WidgetEmpty,
		type StatGroup
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import CardSideButton from './CardSideButton.svelte';

	let {
		career,
		parallel,
		sets
	}: {
		career: InvestigatorCareer | undefined;
		/** Their parallel, when owned. */
		parallel: Card | undefined;
		/** The deckbuilding choices they offer. */
		sets: ChoiceSet[];
	} = $props();

	interface Side {
		label: string;
		decks: number;
		src: string | undefined;
	}

	const sides = $derived.by((): Side[] => {
		if (!parallel) return [];
		return [
			{
				label: m.investigators_versions_parallel_front(),
				decks: career?.parallelFront ?? 0,
				src: getCardImagePath(parallel.code, 'full')
			},
			{
				label: m.investigators_versions_parallel_back(),
				decks: career?.parallelBack ?? 0,
				src: getCardBackImagePath(parallel, 'full')
			}
		];
	});
	let magnified = $state(false);
	/** Every option of each choice with the decks that took it, a row per choice. */
	const choiceRows = $derived.by((): StatGroup[] => {
		const rows = sets.map((set): StatGroup => ({
			stats: choiceCounts(set, career?.choices ?? []).map((c) => ({
				label: deckOptionsLabel(c.options),
				value: c.decks
			})),
			keepEmpty: true
		}));
		if (career?.unrecordedChoices)
			rows[0]?.stats.push({
				label: m.investigators_versions_no_choice(),
				value: career.unrecordedChoices
			});
		return rows;
	});
</script>

{#if sides.length || choiceRows.length}
	<div class="space-y-4">
		{#if sides.length}
			<section>
				{#if choiceRows.length}
					<SectionLabel>{m.investigators_versions_sides_heading()}</SectionLabel>
				{/if}
				<div class="mx-auto mt-2 grid max-w-xl grid-cols-2 gap-3 sm:gap-6">
					{#each sides as side (side.label)}
						<div class="text-center">
							{#if side.src}
								<CardSideButton
									src={side.src}
									alt={side.label}
									dim={!side.decks}
									onclick={() => (magnified = true)}
								/>
							{/if}
							<div class="{BIG_NUMBER.lg} mt-3">
								<span class={side.decks ? '' : COUNT_ZERO}>{side.decks}</span>
							</div>
							<div class="text-primary-500 mt-1.5 text-sm">{side.label}</div>
						</div>
					{/each}
				</div>
			</section>
		{/if}
		{#if choiceRows.length}
			<section>
				{#if sides.length}
					<SectionLabel>{m.investigators_versions_choices_heading()}</SectionLabel>
				{/if}
				<StatNumbers rows={choiceRows} fadeZero />
			</section>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_versions_empty()}</WidgetEmpty>
{/if}

{#if parallel}
	<CardMagnifiedModal card={parallel} isShowing={magnified} onClose={() => (magnified = false)} />
{/if}
