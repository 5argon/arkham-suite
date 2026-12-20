<!--
@component
One side of an errata card: 814 x 1124 px, or the same on its side when `wide`. The picture turns along,
and what's on the card stays upright for whoever reads it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	import back from './back.webp';
	import front from './front.webp';

	interface Props {
		art: 'front' | 'back';
		wide?: boolean;
		/**
		 * The words on the banner of the `back` picture.
		 */
		banner?: string;
		/**
		 * The symbol in the circle of the `back` picture.
		 */
		symbol?: Snippet;
		children: Snippet;
	}
	const { art, wide = false, banner, symbol, children }: Props = $props();
</script>

<div class="face" class:wide>
	<div class="art" style:background-image="url({art === 'front' ? front : back})">
		{#if banner}<div class="banner">{banner}</div>{/if}
	</div>
	{#if symbol}<div class="symbol">{@render symbol()}</div>{/if}
	{@render children()}
</div>

<style>
	.face {
		position: relative;
		overflow: hidden;
		width: 814px;
		height: 1124px;
		color: #140903;
		font-family: 'Arno Pro';
		line-height: 1.12;
	}

	.wide {
		width: 1124px;
		height: 814px;
	}

	.art {
		position: absolute;
		top: 0;
		left: 0;
		width: 814px;
		height: 1124px;
		background-size: 100% 100%;
		transform-origin: 0 0;
	}

	.wide .art {
		transform: rotate(-90deg) translateX(-814px);
	}

	.banner {
		position: absolute;
		top: 88px;
		left: 104px;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 482px;
		height: 98px;
		font-family: 'Teutonic';
		font-size: 54px;
	}

	.symbol {
		position: absolute;
		top: 135px;
		left: 636px;
		display: flex;
		font-size: 58px;
		line-height: 1;
		transform: translate(-50%, -50%);
	}

	.wide .symbol {
		top: 178px;
		left: 135px;
	}
</style>
