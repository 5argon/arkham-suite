<!--
@component
A side of the card that corrects other cards. The front goes under the original with its words showing
below, so it's laid out the same way and its words take as little height as they can. The back shows the
cards it's for, and is always wide.
-->
<script lang="ts">
	import { EncounterSetIcon } from '@5argon/arkham-icon';

	import type { ErrataPatch } from './errata';
	import { erratumCard, errataTitles, isWide, patchedPictures } from './errata-titles';
	import ErrataBack from './ErrataBack.svelte';
	import ErrataCardTitle from './ErrataCardTitle.svelte';
	import ErrataFace from './ErrataFace.svelte';
	import ErrataText from './ErrataText.svelte';
	import { fit } from './fit';
	import { textBox } from './text-box';

	const { patch, side }: { patch: ErrataPatch; side: 'A' | 'B' } = $props();

	const wide = $derived(isWide(patch));
	const cards = $derived(patch.errata.flatMap((erratum) => erratum.cards));
	const encounterSet = $derived(erratumCard(cards[0]).encounterSet);
	const words = $derived(
		wide
			? { max: 40, min: 27, height: 104, comfortable: 29 }
			: { max: 30, min: 21, height: 98, comfortable: 25 }
	);

	const shown = $derived(patchedPictures(patch));
	/**
	 * The room for the pictures on the back.
	 */
	const room = { width: 744, height: 512, gap: 14 };
	const nameSize = $derived(
		shown.length === 1
			? { max: 44, min: 28, height: 52 }
			: { max: 36, min: 26, height: 104, comfortable: 27 }
	);
	/**
	 * All in a row, or in more rows when that makes them clearly larger. `limit` is as wide as one gets,
	 * however much room there is.
	 */
	const grid = $derived.by(() => {
		const { ratio, limit } = wide ? { ratio: 7 / 5, limit: 348 } : { ratio: 5 / 7, limit: 238 };
		let best = { columns: 0, width: 0 };
		for (let columns = shown.length; columns > 0; columns--) {
			const rows = Math.ceil(shown.length / columns);
			const width = (room.width - room.gap * (columns - 1)) / columns;
			const height = (room.height - room.gap * (rows - 1)) / rows;
			const fitting = Math.floor(Math.min(width, height * ratio, limit));
			if (fitting > best.width * 1.2) best = { columns, width: fitting };
		}
		return best;
	});
</script>

{#if side === 'A'}
	<ErrataFace art="front" {wide}>
		<div class="front" class:wide>
			<div class="words" {@attach fit(words)}>
				{#each patch.errata as { citation, cards, text } (text)}
					<div class="erratum">
						<ErrataText {text}>
							{#snippet title()}
								<ErrataCardTitle {citation} titles={errataTitles(cards)} />
							{/snippet}
						</ErrataText>
					</div>
				{/each}
			</div>
		</div>
	</ErrataFace>
{:else}
	<ErrataBack banner="Errata" {nameSize}>
		{#snippet symbol()}
			{#if encounterSet}<EncounterSetIcon {encounterSet} />{/if}
		{/snippet}
		{#snippet pictures()}
			<div
				class="pictures"
				style:gap="{room.gap}px"
				style:max-width="{grid.columns * (grid.width + room.gap)}px"
			>
				{#each shown as { url, card } (url)}
					<div
						class="picture"
						style:width="{grid.width}px"
						style:aspect-ratio={wide ? '7 / 5' : '5 / 7'}
						style:border-radius="{grid.width * (wide ? 0.034 : 0.048)}px"
					>
						<img src={url} alt="" />
						<img class="blurred" src={url} alt="" style:clip-path={textBox(patch.patches, card)} />
					</div>
				{/each}
			</div>
		{/snippet}
		{#snippet name()}
			<ErrataCardTitle citation={patch.errata[0].citation} titles={errataTitles(cards)} />
		{/snippet}
	</ErrataBack>
{/if}

<style>
	.front {
		position: absolute;
		right: 104px;
		bottom: 172px;
		left: 104px;
	}

	.front.wide {
		right: 172px;
		bottom: 98px;
		left: 184px;
	}

	.words {
		text-wrap: pretty;
	}

	.erratum + .erratum {
		margin-top: 0.35em;
	}

	.pictures {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
	}

	.picture {
		position: relative;
		overflow: hidden;
	}

	.picture img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* Its text would spoil the campaign for whoever sorts the patches. */
	.blurred {
		filter: blur(3.5px);
	}
</style>
