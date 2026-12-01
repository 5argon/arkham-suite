<!-- @component The parallel sides and deckbuilding choices played: per investigator on the Investigators pages, and in full on an investigator's own page, where a deck with both parallel sides counts for the front and for the back. -->
<script lang="ts">
	import { parallelPrinting } from '$lib/campaign/decks/card-identity';
	import { deckOptionsLabel } from '$lib/campaign/decks/deck-views';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import {
		BarList,
		Chip,
		InvestigatorRows,
		SectionLabel,
		StatNumbers,
		WidgetEmpty,
		type BarRow
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		careers,
		investigator = null
	}: {
		careers: InvestigatorCareer[];
		/** Set on an investigator's own page: their canonical printing. */
		investigator?: string | null;
	} = $props();

	const withVersions = $derived(careers.filter((c) => c.choices.length || c.parallel));

	const career = $derived(investigator ? careers.find((c) => c.code === investigator) : undefined);
	const hasParallel = $derived(!!investigator && !!parallelPrinting(investigator));
	const sides = $derived([
		{
			stats: [
				{
					label: m.investigators_versions_original(),
					value: (career?.decks ?? 0) - (career?.parallel ?? 0)
				},
				{ label: m.investigators_versions_parallel_front(), value: career?.parallelFront ?? 0 },
				{ label: m.investigators_versions_parallel_back(), value: career?.parallelBack ?? 0 }
			],
			keepEmpty: true
		}
	]);
	const choiceRows = $derived.by((): BarRow[] => {
		if (!investigator || !career) return [];
		const rows: BarRow[] = career.choices.map((c) => {
			const label = deckOptionsLabel(c.options);
			return { id: label, label, value: c.decks };
		});
		if (career.unrecordedChoices)
			rows.push({
				id: 'none',
				label: m.investigators_versions_no_choice(),
				value: career.unrecordedChoices
			});
		return rows;
	});
</script>

{#if investigator}
	{#if career && (hasParallel || choiceRows.length)}
		<div class="space-y-4">
			{#if hasParallel}
				<section>
					<SectionLabel>{m.investigators_versions_sides_heading()}</SectionLabel>
					<StatNumbers rows={sides} />
				</section>
			{/if}
			{#if choiceRows.length}
				<section>
					<SectionLabel>{m.investigators_versions_choices_heading()}</SectionLabel>
					<BarList rows={choiceRows} />
				</section>
			{/if}
		</div>
	{:else}
		<WidgetEmpty>{m.investigators_versions_empty()}</WidgetEmpty>
	{/if}
{:else}
	<InvestigatorRows items={withVersions} empty={m.investigators_versions_empty()}>
		{#snippet trailing(c)}
			<span class="flex max-w-56 flex-wrap justify-end gap-1">
				{#each c.choices as choice (deckOptionsLabel(choice.options))}
					<Chip
						>{m.investigators_versions_choice({
							label: deckOptionsLabel(choice.options),
							count: choice.decks
						})}</Chip
					>
				{/each}
				{#if c.parallel}
					<Chip
						>{m.investigators_versions_parallel_sides({
							front: c.parallelFront,
							back: c.parallelBack
						})}</Chip
					>
				{/if}
			</span>
		{/snippet}
	</InvestigatorRows>
{/if}
