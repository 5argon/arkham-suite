<!--
@component
The side of a card that shows what it corrects: pictures of it, with its name under them.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	import ErrataFace from './ErrataFace.svelte';
	import { fit, type FitOptions } from './fit';

	interface Props {
		banner: string;
		symbol: Snippet;
		pictures: Snippet;
		name: Snippet;
		nameSize: FitOptions;
	}
	const { banner, symbol, pictures, name, nameSize }: Props = $props();
</script>

<ErrataFace art="back" {banner} {symbol} wide>
	<div class="back">
		{@render pictures()}
		<div class="name" {@attach fit(nameSize)}>{@render name()}</div>
	</div>
</ErrataFace>

<style>
	.back {
		position: absolute;
		inset: 80px 118px 80px 250px;
		display: flex;
		flex-direction: column;
		gap: 14px;
		align-items: center;
		justify-content: center;
		text-align: center;
	}

	.back :global(.picture) {
		outline: 2px solid currentColor;
	}

	.name {
		width: 100%;
		font-weight: bold;
		text-wrap: balance;
	}
</style>
