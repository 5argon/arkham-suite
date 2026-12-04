<!--
@component
A `checklist` section (FHV Areas Surveyed): every entry shown as a toggle, ticked straight off the
sheet.
-->
<script lang="ts">
	import { Checkbox } from '@5argon/arkham-life-ui';
	import { toggleEntry, visibleEntries } from '../entry-helpers';
	import type { SectionProps } from './types';

	let { log, section, entries, onChange }: SectionProps = $props();

	const items = $derived(visibleEntries(log, section.id));
	const recorded = $derived(new Set(entries.map((e) => e.key)));
</script>

<div class="flex flex-wrap gap-2">
	{#each items as item (item.key)}
		<Checkbox
			label={item.en.text}
			checked={recorded.has(item.key)}
			onChange={() => onChange(toggleEntry(entries, section.id, item.key))}
		/>
	{/each}
</div>
