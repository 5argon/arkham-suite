<!-- @component Recorded trauma, death and insanity on one line: whether the campaign killed the investigator, drove them insane or devoured them, then each trauma's count beside its mark. -->
<script lang="ts">
	import { DECK_END_LABEL } from '$lib/campaign/decks/deck-end-label';
	import type { DeckTrauma } from '$lib/campaign/decks/deck-trauma';
	import * as m from '$lib/paraglide/messages.js';
	import TraumaMark from './TraumaMark.svelte';

	let { trauma }: { trauma: DeckTrauma } = $props();

	const traumas = $derived(
		(['physical', 'mental'] as const).flatMap((kind) => {
			const count = trauma[kind];
			if (!count) return [];
			const label =
				kind === 'physical'
					? m.investigators_trauma_physical_count({ count })
					: m.investigators_trauma_mental_count({ count });
			return [{ kind, count, label }];
		})
	);
</script>

<span class="inline-flex flex-wrap items-center gap-x-1.5">
	{#if trauma.end}<span>{DECK_END_LABEL[trauma.end]()}</span>{/if}
	{#each traumas as t, i (t.kind)}
		{#if trauma.end || i > 0}<span aria-hidden="true">·</span>{/if}
		<span class="inline-flex items-center gap-0.5 tabular-nums" title={t.label}>
			<TraumaMark kind={t.kind} /><span class="sr-only">{t.label}</span><span aria-hidden="true"
				>{t.count}</span
			>
		</span>
	{/each}
</span>
