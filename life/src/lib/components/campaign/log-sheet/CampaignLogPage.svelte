<!--
@component
One page of the official campaign log with a recorded campaign written on it, in the site's font and
the sheet's own ink. The page keeps its proportions and fits the height it is given.
-->
<script lang="ts">
	import { ChaosTokenDisplay, getCardImagePath } from '@5argon/arkham-life-ui';
	import {
		layoutPhotos,
		layoutSheet,
		layoutTokens,
		SHEET_FONT
	} from '$lib/campaign/log-sheet/layout';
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
	const photoGroups = $derived(layoutPhotos(sheet, values));
	/** Each halo colour the page draws, by the index its filter is named with. */
	const glows = $derived([...new Set(drawn.flatMap((d) => (d.glow ? [d.glow] : [])))]);
	/** Ids for this page's filters and clips, apart from any other page's. */
	const uid = $props.id();
	/** Points to a length that scales with the page (the page is the size container). */
	const pt = (v: number) => `${(v * 100) / w}cqw`;

	/** The checkmark is 1.25 times its box wide; its low point lands a little left of and below the
	 *  box's centre, so the long stroke rises past the box's top right like a pen's. */
	const TICK_W = 1.25;
	const TICK_ASPECT = 1073 / 1238;
	const tickBox = (x: number, y: number, s: number) => {
		const width = s * TICK_W;
		const height = width * TICK_ASPECT;
		return { x: x - s * 0.1 - width * 0.314, y: y + s * 0.25 - height * 0.963, width, height };
	};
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
		<defs>
			<!-- The checkmark every ticked box gets, filled in the sheet's ink. -->
			<symbol id="{uid}-tick" viewBox="0 0 1238 1073">
				<g transform="matrix(0.946675,0,0,0.946675,-1315.421211,-975.735488)">
					<path
						d="M2609.34,1064.16C2634.79,1052.21 2664.6,1075.15 2661.91,1102.33C2657.55,1125.28 2635.86,1136.93 2619.49,1150.67C2451.96,1286.23 2313.35,1453.88 2192.43,1631.45C2100,1771.25 2018.27,1918.41 1952.55,2072.73C1925.9,2126.92 1853.49,2149.69 1800.13,2122.14C1779.58,2112.23 1762.97,2095.44 1751.56,2075.9C1669.71,1939.5 1564.97,1817.56 1446.56,1711.63C1435.8,1702.13 1423.13,1690.83 1424.63,1674.88C1421.28,1647.46 1451.63,1623.44 1477.56,1633C1592.46,1667.12 1699.64,1725.73 1792.49,1801.37C1806.82,1812.78 1819.91,1825.86 1835.44,1835.84C1882.7,1746.64 1940.24,1663.41 1999.98,1582.22C2161.72,1367.85 2367.6,1183.53 2609.34,1064.16Z"
					/>
				</g>
			</symbol>
			<!-- A soft halo behind writing that sits on a dark print. -->
			{#each glows as glow, i (glow)}
				<filter id="{uid}-glow-{i}" x="-20%" y="-60%" width="140%" height="220%">
					<feMorphology in="SourceAlpha" operator="dilate" radius="0.5" result="thick" />
					<feGaussianBlur in="thick" stdDeviation="1" result="blur" />
					<feFlood flood-color={glow} />
					<feComposite in2="blur" operator="in" result="halo" />
					<feMerge>
						<feMergeNode in="halo" />
						<feMergeNode in="halo" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
			{/each}
		</defs>
		<!-- Killed and insane investigators as old photos: sepia, faded and grainy, torn at the edges,
		     on an off-white print border with a soft shadow. -->
		{#if photoGroups.length}
			<defs>
				<filter id="{uid}-sepia" color-interpolation-filters="sRGB">
					<feColorMatrix
						type="matrix"
						values="0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0"
					/>
					<feComponentTransfer result="aged">
						<feFuncR type="linear" slope="0.82" intercept="0.1" />
						<feFuncG type="linear" slope="0.8" intercept="0.08" />
						<feFuncB type="linear" slope="0.74" intercept="0.05" />
					</feComponentTransfer>
					<feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" />
					<feColorMatrix type="saturate" values="0" />
					<feComponentTransfer result="grain">
						<feFuncR type="linear" slope="0.35" intercept="0.72" />
						<feFuncG type="linear" slope="0.35" intercept="0.72" />
						<feFuncB type="linear" slope="0.35" intercept="0.72" />
						<feFuncA type="linear" slope="0" intercept="1" />
					</feComponentTransfer>
					<feBlend in="aged" in2="grain" mode="multiply" />
					<feComposite in2="SourceAlpha" operator="in" />
				</filter>
				<filter id="{uid}-shadow" x="-20%" y="-20%" width="140%" height="140%">
					<feDropShadow
						dx="0.6"
						dy="1"
						stdDeviation="0.9"
						flood-color="#2b1d0e"
						flood-opacity="0.45"
					/>
				</filter>
				<radialGradient id="{uid}-vignette">
					<stop offset="55%" stop-color="#3b2a14" stop-opacity="0" />
					<stop offset="100%" stop-color="#3b2a14" stop-opacity="0.4" />
				</radialGradient>
				{#each photoGroups as group (group.key)}
					{#each group.photos as p (p.key)}
						<clipPath id="{uid}-tear-{p.key}"><polygon points={p.edge} /></clipPath>
					{/each}
				{/each}
			</defs>
			{#each photoGroups as group (group.key)}
				<g transform={group.rotate}>
					{#each group.photos as p (p.key)}
						{@const half = p.size / 2}
						<g transform="translate({p.cx} {p.cy}) rotate({p.angle})" filter="url(#{uid}-shadow)">
							<g clip-path="url(#{uid}-tear-{p.key})">
								<rect x={-half} y={-half} width={p.size} height={p.size} fill="#e9dec6" />
								<image
									href={getCardImagePath(p.code, 'square')}
									x={-half + p.border}
									y={-half + p.border}
									width={p.size - p.border * 2}
									height={p.size - p.border * 2}
									preserveAspectRatio="xMidYMid slice"
									filter="url(#{uid}-sepia)"
								/>
								<rect
									x={-half}
									y={-half}
									width={p.size}
									height={p.size}
									fill="url(#{uid}-vignette)"
								/>
							</g>
						</g>
					{/each}
				</g>
			{/each}
		{/if}
		{#each drawn as d (d.key)}
			{#if d.kind === 'text'}
				<text
					x={d.x}
					y={d.y}
					font-size={d.size}
					fill={d.ink}
					filter={d.glow ? `url(#${uid}-glow-${glows.indexOf(d.glow)})` : undefined}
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
					stroke={d.ink ?? sheet.ink}
					stroke-width={d.width}
					stroke-linecap="round"
					transform={d.rotate}
				/>
			{:else if d.kind === 'image'}
				<image
					href={d.href}
					x={d.x}
					y={d.y}
					width={d.w}
					height={d.h}
					preserveAspectRatio="xMidYMid meet"
					transform={d.rotate}
				/>
			{:else}
				{@const b = tickBox(d.x, d.y, d.s)}
				<use
					href="#{uid}-tick"
					x={b.x}
					y={b.y}
					width={b.width}
					height={b.height}
					fill={d.ink ?? sheet.ink}
					transform={d.rotate}
				/>
			{/if}
		{/each}
	</svg>
	<!-- The chaos bag as the site draws its coins, in line art and the sheet's ink. -->
	{#each coins as c (c.key)}
		<div
			class="coins absolute flex flex-wrap content-start"
			style="left: {(c.x * 100) / w}%; top: {(c.y * 100) / h}%; width: {pt(c.w)}; gap: {pt(
				c.gap
			)}; font-size: {pt(
				c.size
			)}; color: {sheet.ink}; transform: rotate({c.angle}deg); transform-origin: {pt(
				c.origin[0]
			)} {pt(c.origin[1])}"
			aria-hidden="true"
		>
			{#each c.tokens as token, i (i)}
				<ChaosTokenDisplay {token} sealed noColor hideLabel size="" />
			{/each}
		</div>
	{/each}
</div>

<style>
	/* A coin's ring touches the edge of its picture; on a fractional pixel the edge would be cut. */
	.coins :global(svg) {
		overflow: visible;
	}
</style>
