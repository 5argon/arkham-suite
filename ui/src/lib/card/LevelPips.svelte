<script lang="ts">
	import clsx from 'clsx';

	interface Prop {
		xp: number;
		keepWhite?: boolean;
		shadowed?: boolean;
		themed?: boolean;
	}
	const { xp, keepWhite, shadowed, themed }: Prop = $props();
</script>

<span class="inline-flex cursor-default whitespace-nowrap select-none">
	{#each Array(xp) as _, i (i)}
		<i
			class={clsx(
				keepWhite
					? 'text-white'
					: themed
						? 'text-primary-800 dark:text-primary-200'
						: 'text-black dark:text-white'
			)}
		>
			<svg width="7" height="7">
				<circle class:shadowed cx="3.5" cy="3.5" r="2.5" fill="currentColor" />
			</svg>
		</i>
	{/each}
</span>

<style>
	i {
		width: 7px;
		height: 7px;
	}

	/* A dark edge. A drop shadow would do, but a page can hold a thousand dots and WebKit redraws each
	   one's filter when anything moves. */
	.shadowed {
		stroke: rgb(0 0 0 / 0.55);
		stroke-width: 1.5;
		paint-order: stroke;
	}
</style>
