<!--
@component
The errata patch cards of one version, both sides of each. The header only says which products they're
for, so nothing is spoiled before it's opened.
-->
<script lang="ts">
	import { ProductIcon } from '@5argon/arkham-icon';
	import { Foldout, MagnifiedModal } from '@5argon/arkham-life-ui';
	import { u as stringUtils } from '@5argon/arkham-string';

	import * as m from '$lib/paraglide/messages.js';
	import type { ErrataPatchCard, ErrataVersion } from '$lib/server/errata';

	const { version }: { version: ErrataVersion } = $props();

	const title = $derived.by(() => {
		const [source, number] = version.citation.split('-');
		return source === 'grimoire'
			? m.errata_grimoire_version({ version: number })
			: m.errata_faq_version({ version: number });
	});
	const products = $derived([
		...new Set(version.cards.map(({ product }) => stringUtils.productName(product, true)))
	]);

	let magnified = $state<{ path: string; name: string }>();

	function nameOf({ product, names, isGuide }: ErrataPatchCard): string {
		if (!isGuide) return names.join(', ');
		return m.errata_campaign_guide({ name: names[0] ?? stringUtils.productName(product, true) });
	}
</script>

{#snippet picture({ path, wide }: ErrataPatchCard['front'], name: string)}
	<!-- Two wide ones fill the row, and a tall one is as tall as those are wide, so all are one size. -->
	<button
		class="cursor-zoom-in"
		style:width="calc((100% - 0.5rem) / 2 * {wide ? '1' : '5 / 7'})"
		onclick={() => (magnified = { path, name })}
		type="button"
	>
		<img
			alt={name}
			class="h-auto w-full rounded-md shadow-md sm:rounded-lg"
			height={wide ? 750 : 1050}
			loading="lazy"
			src={path}
			width={wide ? 1050 : 750}
		/>
	</button>
{/snippet}

<Foldout {title}>
	{#snippet subtitle()}{products.join(', ')}{/snippet}
	{#snippet right()}
		<span class="shrink-0 text-sm">{m.errata_card_count({ count: version.cards.length })}</span>
	{/snippet}
	<div class="grid gap-x-6 gap-y-5 p-3 lg:grid-cols-2">
		{#each version.cards as card (card.front.path)}
			{@const name = nameOf(card)}
			<figure class="flex flex-col">
				<div class="flex flex-1 items-center justify-center gap-2">
					{@render picture(card.front, name)}
					{@render picture(card.back, m.errata_back({ name }))}
				</div>
				<figcaption class="text-secondary-900 dark:text-secondary-100 mt-1 text-center text-sm">
					<ProductIcon product={card.product} />
					{name}
				</figcaption>
			</figure>
		{/each}
	</div>
</Foldout>

<MagnifiedModal isShowing={magnified !== undefined} onClose={() => (magnified = undefined)}>
	{#if magnified}
		<img
			alt={magnified.name}
			class="h-auto max-h-[92vh] w-auto max-w-[96vw] rounded-xl object-contain"
			src={magnified.path}
		/>
	{/if}
</MagnifiedModal>
