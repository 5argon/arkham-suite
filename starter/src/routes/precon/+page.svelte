<script lang="ts">
	import { PageLead, TextParagraph } from '@5argon/arkham-life-ui';
	import { Product } from '@5argon/arkham-kohaku';
	import { u as stringUtils } from '@5argon/arkham-string';
	import { createCardResolver } from '$lib/card-data';
	import * as m from '$lib/paraglide/messages.js';
	import PreconListBanner from './PreconListBanner.svelte';

	const cardResolver = createCardResolver();

	const investigators = [
		{ code: '12001', slug: 'daniela' },
		{ code: '12004', slug: 'joe' },
		{ code: '12007', slug: 'trish' },
		{ code: '12010', slug: 'dexter' },
		{ code: '12013', slug: 'isabelle' }
	] as const;

	const resolvedInvestigators = investigators.map((inv) => ({
		card: cardResolver.resolve(inv.code),
		slug: inv.slug,
		imageUrl: `/image/precon/${inv.slug}.webp`
	}));

	const core = stringUtils.productName(Product.CoreSet2026);
</script>

<svelte:head>
	<title>{m.precon_title()}</title>
</svelte:head>

<PageLead title={m.precon_title()} image="/image/resource/precon.webp" />

<div class="mx-auto max-w-4xl px-4 py-6">
	<TextParagraph>
		{m.precon_intro_before_strong({ core })} <strong>{m.precon_intro_strong()}</strong
		>{m.precon_intro_after_strong()}
    </TextParagraph>

	<TextParagraph>
		{m.precon_design_before_strong()} <strong>{m.precon_design_strong()}</strong>
		{m.precon_design_after_strong()}
	</TextParagraph>

	<TextParagraph>
		{m.precon_advice_before_strong()} <strong>{m.precon_advice_strong()}</strong>
		{m.precon_advice_after_strong()}
	</TextParagraph>

	<div class="flex flex-col gap-4">
		{#each resolvedInvestigators as inv (inv.card.code)}
			<PreconListBanner card={inv.card} imageUrl={inv.imageUrl} href="/precon/{inv.slug}" />
		{/each}
	</div>
</div>
