<!--
@component
A count shown as the log's printed row of boxes, each box up to the count marked (a heart for FHV's
Relationship Level, a tick for TDC's task progress). Clicking a box sets the count to it; clicking the
last marked box takes one back. Boxes past `max` stay dim; a count past the boxes marks them all.
-->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';

	interface Props {
		value: number;
		/** Boxes printed in the log. */
		boxes: number;
		/** The highest count the campaign can reach, when below the boxes. */
		max?: number;
		mark: 'heart' | 'tick';
		/** Screen-reader name of the box that sets the count to `n`. */
		label: (n: number) => string;
		onChange: (value: number) => void;
	}
	let { value, boxes, max, mark, label, onChange }: Props = $props();

	const counts = $derived(Array.from({ length: boxes }, (_, i) => i + 1));
</script>

<span class="inline-flex flex-wrap">
	{#each counts as n (n)}
		{@const marked = n <= value}
		<button
			type="button"
			aria-label={label(n)}
			aria-pressed={marked}
			disabled={max != null && n > max}
			class={[
				'border-primary-500 dark:border-primary-400 -ml-px flex size-7 items-center justify-center border first:ml-0',
				'cursor-pointer disabled:cursor-not-allowed disabled:opacity-30',
				marked
					? 'bg-secondary-500/15 hover:bg-secondary-500/25'
					: 'hover:bg-primary-200/60 dark:hover:bg-primary-700/50 disabled:hover:bg-transparent'
			]}
			onclick={() => onChange(n === value ? n - 1 : n)}
		>
			{#if marked}
				<span
					class={[
						'text-sm',
						mark === 'heart'
							? 'text-rose-600 dark:text-rose-400'
							: 'text-secondary-700 dark:text-secondary-300'
					]}
					aria-hidden="true"
				>
					<FaIcon icon={mark === 'heart' ? FaIconType.Health : FaIconType.Check} />
				</span>
			{/if}
		</button>
	{/each}
</span>
