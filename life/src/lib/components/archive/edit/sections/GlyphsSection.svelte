<!--
@component
TDC "Alien Glyphs": the 26 runes as toggle tiles (rune art + meaning); a learned rune is recorded.
-->
<script lang="ts">
	import { toggleEntry, visibleEntries } from '../entry-helpers';
	import FallbackImage from '../FallbackImage.svelte';
	import type { SectionProps } from './types';

	let { log, section, entries, onChange }: SectionProps = $props();

	const glyphs = $derived(visibleEntries(log, section.id));
	const recorded = $derived(new Set(entries.map((e) => e.key)));

	function itemId(key: string) {
		const dot = key.indexOf('.');
		return dot >= 0 ? key.slice(dot + 1) : key;
	}
	function glyphUrl(key: string) {
		return `/image/campaign/glyph/${itemId(key)}.png`;
	}
</script>

<div class="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
	{#each glyphs as g (g.key)}
		{@const on = recorded.has(g.key)}
		<button
			type="button"
			onclick={() => onChange(toggleEntry(entries, section.id, g.key))}
			aria-pressed={on}
			class={[
				'flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border p-2 text-center',
				on
					? 'border-secondary-400 bg-secondary-500/20 shadow-secondary-500/40 text-black shadow-[0_0_10px] dark:text-white'
					: 'border-primary-300 dark:border-primary-700 text-primary-500 dark:text-primary-400 hover:border-secondary-400 hover:text-black dark:hover:text-white'
			]}
		>
			<!-- A glyph without art shows a symbol. -->
			<FallbackImage
				src={glyphUrl(g.key)}
				alt={g.en.text}
				class="h-12 w-12 object-contain {on ? '' : 'opacity-60 grayscale'}"
			>
				{#snippet fallback()}
					<span class="text-2xl leading-none opacity-70">{on ? '✦' : '◇'}</span>
				{/snippet}
			</FallbackImage>
			<span class="text-[0.7rem] leading-tight font-medium">{g.en.text}</span>
		</button>
	{/each}
</div>
