<!-- @component The parallel sides and deckbuilding choices an investigator was played with; a deck with both parallel sides counts for the front and for the back. A side's scan opens its card large, and a count its decks. -->
<script lang="ts">
	import {
		CardMagnifiedModal,
		getCardBackImagePath,
		getCardImagePath
	} from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import { choiceCounts, tookOption, type ChoiceSet } from '$lib/campaign/decks/deck-choices';
	import { hasParallelBack, hasParallelFront } from '$lib/campaign/decks/card-identity';
	import { countedDecks, deckOptionsLabel, type CountSource } from '$lib/campaign/decks/deck-views';
	import type { DeckHistoryEntry, InvestigatorCareer } from '$lib/profile/profile-types';
	import {
		BIG_NUMBER,
		COUNT_ZERO,
		DecksButton,
		DecksModal,
		DecksModalState,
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
		sets,
		name,
		source
	}: {
		career: InvestigatorCareer | undefined;
		/** Their parallel, when owned. */
		parallel: Card | undefined;
		/** The deckbuilding choices they offer. */
		sets: ChoiceSet[];
		/** The investigator's name, over the decks a count opens. */
		name: string;
		/** Their decks, which a count opens. */
		source: CountSource;
	} = $props();

	interface Side {
		label: string;
		decks: number;
		src: string | undefined;
		took: (deck: DeckHistoryEntry) => boolean;
	}

	const modal = new DecksModalState();
	/** What a count opens: the decks behind it, under the investigator and what they count for. */
	const decksOf = (label: string, count: number, took: (deck: DeckHistoryEntry) => boolean) => ({
		title: `${name} · ${label}`,
		summary: m.cards_decks({ count }),
		decks: countedDecks(source, count, took)
	});

	const sides = $derived.by((): Side[] => {
		if (!parallel) return [];
		return [
			{
				label: m.investigators_versions_parallel_front(),
				decks: career?.parallelFrontDecks ?? 0,
				src: getCardImagePath(parallel.code, 'full'),
				took: (d) => hasParallelFront(d.parallel)
			},
			{
				label: m.investigators_versions_parallel_back(),
				decks: career?.parallelBackDecks ?? 0,
				src: getCardBackImagePath(parallel, 'full'),
				took: (d) => hasParallelBack(d.parallel)
			}
		];
	});
	let magnified = $state(false);
	/** Every option of each choice with the decks that took it, a row per choice. */
	const choiceRows = $derived(
		sets.map((set): StatGroup => ({
			stats: choiceCounts(set, career?.choices ?? []).map((c) => {
				const label = deckOptionsLabel(c.options);
				return {
					label,
					value: c.decks,
					decks: () => decksOf(label, c.decks, tookOption(set.key, c.options))
				};
			}),
			keepEmpty: true
		}))
	);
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
								{#if side.decks}
									<DecksButton
										label={side.label}
										{modal}
										content={() => decksOf(side.label, side.decks, side.took)}
										>{side.decks}</DecksButton
									>
								{:else}
									<span class={COUNT_ZERO}>{side.decks}</span>
								{/if}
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
				<StatNumbers rows={choiceRows} fadeZero {modal} />
			</section>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_versions_empty()}</WidgetEmpty>
{/if}

<DecksModal {modal} />

{#if parallel}
	<CardMagnifiedModal card={parallel} isShowing={magnified} onClose={() => (magnified = false)} />
{/if}
