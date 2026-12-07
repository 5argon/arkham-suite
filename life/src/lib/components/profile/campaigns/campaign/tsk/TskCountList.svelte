<!-- @component A titled list of choices, each with a bar and how many plays made it; a bar hovers to its per-difficulty breakdown. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { difficultyBreakdown } from '$lib/campaign/utils/difficulty';
	import type { Tally } from '$lib/campaign/utils/tally';
	import { BarList, SectionLabel } from '$lib/components/profile/_primitives';

	let {
		heading,
		rows
	}: {
		heading: Snippet;
		rows: { id: string; label: string; tally?: Tally }[];
	} = $props();

	const bars = $derived(
		rows.map((r) => {
			const count = r.tally?.total ?? 0;
			return {
				id: r.id,
				label: r.label,
				value: count,
				text: count > 0 ? `×${count}` : '—',
				detail: r.tally ? difficultyBreakdown(r.tally.byDifficulty) : ''
			};
		})
	);
</script>

<div>
	<SectionLabel>{@render heading()}</SectionLabel>
	<BarList rows={bars} />
</div>
