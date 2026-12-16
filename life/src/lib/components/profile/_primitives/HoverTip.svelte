<!-- @component The body of a shared HoverTipState tooltip: a card line, text, or sections split by a line; `markup` renders Arkham glyphs. -->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import { ArkhamRuleText, CardLine, HoverTooltip } from '@5argon/arkham-life-ui';
	import type { HoverTipState } from './hover-tip.svelte';

	let { tip, markup = false }: { tip: HoverTipState; markup?: boolean } = $props();
</script>

{#snippet text(s: string)}{#if markup}{@html safeMarkup(s)}{:else}{s}{/if}{/snippet}

<HoverTooltip visible={tip.visible} referenceElement={tip.ref}>
	{#if tip.card}
		<span class="block py-1 text-xs text-neutral-900 dark:text-neutral-100">
			<!-- The hover target shows the card's art already, as the ui's own card tooltips assume. -->
			<CardLine card={tip.card} hideQuantity hideStrip />
			{#each tip.details as line, i (i)}
				<span class="mt-1 block text-neutral-600 dark:text-neutral-300">{line}</span>
			{/each}
		</span>
	{:else}
		<span class="block max-w-xs py-1 text-xs text-neutral-900 dark:text-neutral-100">
			{#if tip.text}
				{@render text(tip.text)}
			{:else if tip.sections.length}
				{#each tip.sections as section, i (i)}
					<span
						class={[
							'block whitespace-pre-line',
							i > 0 && 'mt-1.5 border-t border-neutral-300 pt-1.5 dark:border-neutral-600'
						]}
						>{#if tip.rule}<ArkhamRuleText text={section} />{:else}{@render text(
								section
							)}{/if}</span
					>
				{/each}
			{:else}
				{#if tip.title}<span class="font-semibold">{@render text(tip.title)}</span>{/if}
				{#each tip.details as line, i (i)}
					{#if tip.title || i > 0}<br />{/if}
					<span class="text-neutral-600 dark:text-neutral-300">{line}</span>
				{/each}
			{/if}
		</span>
	{/if}
</HoverTooltip>
