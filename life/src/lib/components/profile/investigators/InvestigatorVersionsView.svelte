<!-- @component The parallel sides and deckbuilding choices an investigator was played with; a deck with both parallel sides counts for the front and for the back. -->
<script lang="ts">
	import { parallelPrinting } from '$lib/campaign/decks/card-identity';
	import { deckOptionsLabel } from '$lib/campaign/decks/deck-views';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import {
		BarList,
		SectionLabel,
		StatNumbers,
		WidgetEmpty,
		type BarRow
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		career,
		investigator
	}: {
		career: InvestigatorCareer | undefined;
		/** Their canonical printing. */
		investigator: string | null;
	} = $props();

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
		if (!career) return [];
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
