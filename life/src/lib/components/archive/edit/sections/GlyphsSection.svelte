<!--
@component
TDC "Alien Glyphs": all 26 runes of the glyph record as toggle tiles, each with the word its card
prints for it. A found rune is recorded.
-->
<script lang="ts">
	import { TdcGlyphIcon } from '@5argon/arkham-icon';
	import { itemLabel } from '$lib/campaign/records/campaign-log-source';
	import { toggleEntry } from '../entry-helpers';
	import type { SectionProps } from './types';

	let { log, section, entries, onChange }: SectionProps = $props();

	const glyphs = $derived(
		(section.items ?? []).map((it) => ({
			id: it.id,
			key: `${section.id}.${it.id}`,
			word: itemLabel(log, it.id)
		}))
	);
	const recorded = $derived(new Set(entries.map((e) => e.key)));
</script>

<div class="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
	{#each glyphs as g (g.key)}
		{@const on = recorded.has(g.key)}
		<button
			type="button"
			onclick={() => onChange(toggleEntry(entries, section.id, g.key))}
			aria-pressed={on}
			class={[
				'flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg border p-2 text-center',
				on
					? 'border-secondary-400 bg-secondary-500/20 shadow-secondary-500/40 text-black shadow-[0_0_10px] dark:text-white'
					: 'border-primary-300 dark:border-primary-700 text-primary-400 dark:text-primary-600 hover:border-secondary-400 hover:text-black dark:hover:text-white'
			]}
		>
			<span class="text-4xl leading-none"><TdcGlyphIcon glyph={g.id} /></span>
			<span class="text-[0.7rem] leading-tight font-medium">{g.word}</span>
		</button>
	{/each}
</div>
