<!--
@component
EotE "Seals Placed" / "Seals Recovered": the five seals as toggleable token art (their notes entries
are glyph-only text, unsearchable in a dropdown).
-->
<script lang="ts">
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { toggleEntry, visibleEntries } from '../entry-helpers';
	import FallbackImage from '../FallbackImage.svelte';
	import type { SectionProps } from './types';

	let { log, section, entries, onChange }: SectionProps = $props();

	const seals = $derived(visibleEntries(log, section.id));
	const recorded = $derived(new Set(entries.map((e) => e.key)));

	/** `seals_placed.seal_c` → `c`. */
	const sealLetter = (key: string) => key.slice(key.lastIndexOf('_') + 1);
	/** Seal art is numbered 1–5 for a–e. */
	const sealImg = (key: string) => `/campaign/eote/seal${sealLetter(key).charCodeAt(0) - 96}.png`;
	const sealLabel = (key: string) => m.archive_seal({ letter: sealLetter(key).toUpperCase() });

	const tip = new HoverTipState();
</script>

<div class="flex flex-wrap gap-3">
	{#each seals as s (s.key)}
		{@const on = recorded.has(s.key)}
		<button
			type="button"
			onclick={() => onChange(toggleEntry(entries, section.id, s.key))}
			onmouseenter={(e) => tip.showText(sealLabel(s.key), e)}
			onmouseleave={tip.hide}
			aria-pressed={on}
			aria-label={sealLabel(s.key)}
			class={[
				'flex h-24 w-20 cursor-pointer items-center justify-center rounded-lg border p-1',
				on
					? 'border-secondary-400 bg-secondary-500/15 shadow-secondary-500/40 shadow-[0_0_12px]'
					: 'border-primary-300 dark:border-primary-700 hover:border-secondary-400'
			]}
		>
			<!-- A seal without art shows its letter. -->
			<FallbackImage
				src={sealImg(s.key)}
				alt={sealLabel(s.key)}
				class="h-20 w-16 object-contain {on ? '' : 'opacity-30 grayscale'}"
			>
				{#snippet fallback()}
					<span class={['text-2xl font-bold', on ? 'text-secondary-500' : 'text-primary-400']}
						>{sealLetter(s.key).toUpperCase()}</span
					>
				{/snippet}
			</FallbackImage>
		</button>
	{/each}
</div>

<HoverTip {tip} />
