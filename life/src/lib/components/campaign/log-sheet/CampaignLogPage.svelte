<!--
@component
One page of the official campaign log with a recorded campaign written on it, in the site's font and
the sheet's own ink. The page keeps its proportions and fits the height it is given.
-->
<script lang="ts">
	import { ChaosTokenDisplay } from '@5argon/arkham-life-ui';
	import { layoutSheet, layoutTokens, SHEET_FONT } from '$lib/campaign/log-sheet/layout';
	import { sheetImage } from '$lib/campaign/log-sheet/sheets';
	import type { LogSheet, SlotValue } from '$lib/campaign/log-sheet/types';

	interface Props {
		sheet: LogSheet;
		values: ReadonlyMap<string, SlotValue>;
		alt: string;
	}
	let { sheet, values, alt }: Props = $props();

	const [w, h] = $derived(sheet.size);
	const drawn = $derived(layoutSheet(sheet, values));
	const coins = $derived(layoutTokens(sheet, values));
	/** Points to a length that scales with the page (the page is the size container). */
	const pt = (v: number) => `${(v * 100) / w}cqw`;

	/** A handwritten tick filling a box of size `s` centred on `x, y`. */
	const tick = (x: number, y: number, s: number) =>
		`M ${x - s * 0.35} ${y} L ${x - s * 0.05} ${y + s * 0.32} L ${x + s * 0.45} ${y - s * 0.45}`;
</script>

<div
	class="relative mx-auto"
	style="aspect-ratio: {w} / {h}; width: min(100%, calc((100dvh - 11rem) * {w} / {h})); container-type: inline-size"
>
	<img
		src={sheetImage(sheet)}
		{alt}
		class="absolute inset-0 h-full w-full select-none"
		draggable="false"
	/>
	<svg
		viewBox="0 0 {w} {h}"
		class="absolute inset-0 h-full w-full"
		aria-hidden="true"
		font-family="{SHEET_FONT}, serif"
		fill={sheet.ink}
	>
		{#each drawn as d (d.key)}
			{#if d.kind === 'text'}
				<text
					x={d.x}
					y={d.y}
					font-size={d.size}
					text-anchor={d.anchor}
					textLength={d.fit}
					lengthAdjust={d.fit ? 'spacingAndGlyphs' : undefined}
					transform={d.rotate}>{d.text}</text
				>
			{:else if d.kind === 'line'}
				<line
					x1={d.x1}
					y1={d.y1}
					x2={d.x2}
					y2={d.y2}
					stroke={sheet.ink}
					stroke-width={d.width}
					stroke-linecap="round"
					transform={d.rotate}
				/>
			{:else}
				<path
					d={tick(d.x, d.y, d.s)}
					fill="none"
					stroke={sheet.ink}
					stroke-width={Math.max(0.8, d.s * 0.13)}
					stroke-linecap="round"
					stroke-linejoin="round"
					transform={d.rotate}
				/>
			{/if}
		{/each}
	</svg>
	<!-- The chaos bag as the site draws its coins, in line art and the sheet's ink. -->
	{#each coins as c (c.key)}
		<div
			class="absolute flex flex-wrap content-start"
			style="left: {(c.x * 100) / w}%; top: {(c.y * 100) / h}%; width: {pt(c.w)}; gap: {pt(
				c.gap
			)}; font-size: {pt(
				c.size
			)}; color: {sheet.ink}; transform: rotate({c.angle}deg); transform-origin: top left"
			aria-hidden="true"
		>
			{#each c.tokens as token, i (i)}
				<ChaosTokenDisplay {token} sealed noColor hideLabel size="" />
			{/each}
		</div>
	{/each}
</div>
