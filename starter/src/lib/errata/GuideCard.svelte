<!--
@component
A side of the card with everything corrected in a campaign guide. What doesn't fit on the first side goes
on to the second. When all of it fits, the second shows the first page of the guide, if
`guide-pages` has it.
-->
<script lang="ts">
	import { ProductIcon } from '@5argon/arkham-icon';
	import { u as stringUtils } from '@5argon/arkham-string';

	import type { GuideErrata } from './errata';
	import { citationLabel, newest } from './errata-titles';
	import ErrataBack from './ErrataBack.svelte';
	import ErrataFace from './ErrataFace.svelte';
	import ErrataText from './ErrataText.svelte';
	import { fontsLoaded } from './fit';

	const { guide, side }: { guide: GuideErrata; side: 'A' | 'B' } = $props();

	const pages = import.meta.glob<string>('./guide-pages/*.webp', {
		eager: true,
		import: 'default'
	});
	const page = $derived(pages[`./guide-pages/${guide.product}.webp`]);

	const banner = 'Campaign Guide Errata';
	const height = 618;
	let fitting = $state<number>();
	const continued = $derived(fitting !== undefined && fitting < guide.errata.length);
	const shown = $derived(
		continued
			? side === 'A'
				? guide.errata.slice(0, fitting)
				: guide.errata.slice(fitting)
			: guide.errata
	);

	/**
	 * How many fit on the first side, leaving room for the line that says there's more.
	 */
	function measure(element: HTMLElement) {
		void fontsLoaded().then(() => {
			const ends = [...element.children].map(
				(child) => (child as HTMLElement).offsetTop + (child as HTMLElement).offsetHeight
			);
			fitting =
				ends.at(-1)! <= height ? ends.length : ends.filter((end) => end <= height - 36).length;
		});
	}
</script>

{#snippet symbol()}<ProductIcon product={guide.product} />{/snippet}

{#if side === 'B' && page && fitting !== undefined && !continued}
	<ErrataBack {banner} {symbol} nameSize={{ max: 44, min: 28, height: 52 }}>
		{#snippet pictures()}<img class="picture page" src={page} alt="" />{/snippet}
		{#snippet name()}
			({citationLabel(newest(guide.errata))})
			{guide.name ?? stringUtils.productName(guide.product, true)}
		{/snippet}
	</ErrataBack>
{:else}
	<ErrataFace art="back" {banner} {symbol} wide>
		<div class="words" data-fitted={fitting} data-limit={height} {@attach measure}>
			{#each shown as { citation, titles, text } (text)}
				<div class="erratum">
					<ErrataText {text}>
						{#snippet title()}
							{#each titles as title (title)}
								<div>({citationLabel(citation)}) {title}</div>
							{/each}
						{/snippet}
					</ErrataText>
				</div>
			{/each}
		</div>
		{#if continued && side === 'A'}<div class="more">(Continued on reverse side.)</div>{/if}
	</ErrataFace>
{/if}

<style>
	.page {
		height: 334px;
	}

	.words {
		position: absolute;
		top: 104px;
		right: 128px;
		left: 262px;
		font-size: 26px;
		line-height: 1.16;
	}

	.erratum + .erratum {
		margin-top: 0.45em;
	}

	.more {
		position: absolute;
		right: 140px;
		bottom: 94px;
		font-size: 26px;
		font-weight: bold;
	}
</style>
