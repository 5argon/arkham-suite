<!-- @component A radar of shares on equal spokes: the filled shape is the subject, the dashed outline a reference to compare against. -->
<script lang="ts" module>
	export interface RadarAxis {
		id: string;
		label: string;
		/** 0–1 of the spoke. */
		value: number;
		/** 0–1 of the spoke, for the reference outline. */
		reference?: number;
		detail?: string;
	}
</script>

<script lang="ts">
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let { axes }: { axes: RadarAxis[] } = $props();

	const R = 70;
	const CX = 130;
	const CY = 100;
	const LABEL_GAP = 12;

	const angle = (i: number) => (Math.PI * 2 * i) / axes.length - Math.PI / 2;
	const point = (i: number, share: number) => {
		const a = angle(i);
		return [CX + Math.cos(a) * R * share, CY + Math.sin(a) * R * share] as const;
	};
	const ring = (share: number) =>
		axes
			.map((_, i) =>
				point(i, share)
					.map((n) => n.toFixed(1))
					.join(',')
			)
			.join(' ');
	const shape = (pick: (a: RadarAxis) => number) =>
		axes
			.map((a, i) =>
				point(i, Math.max(0, Math.min(1, pick(a))))
					.map((n) => n.toFixed(1))
					.join(',')
			)
			.join(' ');

	const hasReference = $derived(axes.some((a) => a.reference !== undefined));
	const anchor = (i: number) => {
		const x = Math.cos(angle(i));
		return x > 0.3 ? 'start' : x < -0.3 ? 'end' : 'middle';
	};
	const labelAt = (i: number) => {
		const a = angle(i);
		return [CX + Math.cos(a) * (R + LABEL_GAP), CY + Math.sin(a) * (R + LABEL_GAP) + 3] as const;
	};

	const tip = new HoverTipState();
</script>

{#if axes.length >= 3}
	<svg
		viewBox="0 0 260 200"
		class="mx-auto block w-full max-w-sm"
		role="img"
		aria-label={axes.map((a) => `${a.label}: ${a.detail ?? ''}`).join(', ')}
	>
		{#each [0.25, 0.5, 0.75, 1] as share (share)}
			<polygon
				points={ring(share)}
				class="stroke-primary-200 dark:stroke-primary-700 fill-none"
				stroke-width="0.75"
			/>
		{/each}
		{#each axes as a, i (a.id)}
			{@const [x, y] = point(i, 1)}
			<line
				x1={CX}
				y1={CY}
				x2={x}
				y2={y}
				class="stroke-primary-200 dark:stroke-primary-700"
				stroke-width="0.75"
			/>
		{/each}
		{#if hasReference}
			<polygon
				points={shape((a) => a.reference ?? 0)}
				class="stroke-primary-500 fill-none"
				stroke-width="1.25"
				stroke-dasharray="3 2"
			/>
		{/if}
		<polygon
			points={shape((a) => a.value)}
			class="fill-secondary-500/30 stroke-secondary-500"
			stroke-width="1.75"
			stroke-linejoin="round"
		/>
		{#each axes as a, i (a.id)}
			{@const [x, y] = labelAt(i)}
			{@const [px, py] = point(i, Math.max(0, Math.min(1, a.value)))}
			<circle cx={px} cy={py} r="2.25" class="fill-secondary-500" />
			<text
				{x}
				{y}
				text-anchor={anchor(i)}
				role="img"
				aria-label="{a.label}: {a.detail ?? ''}"
				class="fill-primary-700 dark:fill-primary-200 cursor-default text-[9px] font-medium"
				onmouseenter={(e) => tip.show(a.label, a.detail ?? '', e)}
				onmouseleave={tip.hide}
			>
				{a.label}
			</text>
		{/each}
	</svg>
	<HoverTip {tip} />
{/if}
