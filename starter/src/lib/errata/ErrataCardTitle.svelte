<!--
@component
What a correction is about, like "(v1.2) Historical Society (130 & 132)" with the symbol of the product
before the numbers. With more than one card, each name stays with its numbers when it fits on a line.
-->
<script lang="ts">
	import type { Product } from '@5argon/arkham-kohaku';
	import { ProductIcon } from '@5argon/arkham-icon';

	import type { Citation } from './errata';
	import { citationLabel, type ErrataTitle, numbersText } from './errata-titles';

	interface Props {
		citation: Citation;
		titles: ErrataTitle[];
	}
	const { citation, titles }: Props = $props();

	/**
	 * A line may end with the dash of "Act 1b—A Sacrifice Made" but not start with it.
	 */
	const keepDash = (name: string) => name.replaceAll('—', '\u2060—');
</script>

{#snippet numbered(product: Product, numbers: string[])}
	(<span class="symbol"><ProductIcon {product} /></span>
	{numbersText(numbers)})
{/snippet}

({citationLabel(citation)})
{#each titles as { name, product, numbers }, i (name)}
	<span class:together={titles.length > 1}
		>{keepDash(name)}
		<span class="number"
			>{@render numbered(product, numbers)}{i < titles.length - 1 ? ',' : ''}</span
		></span
	>
{/each}

<style>
	.together {
		display: inline-block;
		margin-right: 0.25em;
	}

	.number {
		white-space: nowrap;
	}

	.symbol {
		display: inline-block;
		margin-block: -0.2em;
		vertical-align: -0.12em;
		line-height: 1;
	}
</style>
