<!-- @component Recorded trauma, death and insanity on one line: whether the campaign killed the investigator, drove them insane or devoured them, then each trauma's count beside its mark, which names its kind on hover. -->
<script lang="ts">
	import { DECK_END_LABEL } from '$lib/campaign/decks/deck-end-label';
	import type { DeckTrauma } from '$lib/campaign/decks/deck-trauma';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from '$lib/components/profile/_primitives/HoverTip.svelte';
	import { HoverTipState } from '$lib/components/profile/_primitives/hover-tip.svelte';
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
			const name =
				kind === 'physical' ? m.investigators_trauma_physical() : m.investigators_trauma_mental();
			return [{ kind, count, label, name }];
		})
	);

	const tip = new HoverTipState();
</script>

<span class="inline-flex flex-wrap items-center gap-x-1.5">
	{#if trauma.end}<span>{DECK_END_LABEL[trauma.end]()}</span>{/if}
	{#each traumas as t, i (t.kind)}
		{#if trauma.end || i > 0}<span aria-hidden="true">·</span>{/if}
		<span
			class="inline-flex items-center gap-0.5 tabular-nums"
			role="img"
			aria-label={t.label}
			onmouseenter={(e) => tip.showText(t.name, e)}
			onmouseleave={tip.hide}
		>
			<TraumaMark kind={t.kind} /><span aria-hidden="true">{t.count}</span>
		</span>
	{/each}
</span>

<HoverTip {tip} />
