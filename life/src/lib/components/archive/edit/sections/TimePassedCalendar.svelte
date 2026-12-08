<!--
@component
The Scarlet Keys' Time Passed calendar as printed in the log: a spot is ticked when that much time
has passed. Clicking a spot sets the time to it; clicking the last ticked spot takes one back. Time
past the last spot leaves them all ticked. The letters the cell wrote under a spot (Θ, ψ, δ) show in
it, beside a printed one.
-->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import {
		TIME_TRACK_MARKS,
		TIME_TRACK_ROW,
		TIME_TRACK_SPOTS
	} from '$lib/campaign/campaigns/tsk/time-track';

	interface Props {
		value: number;
		/** Letters written under each spot. */
		written?: ReadonlyMap<number, string[]>;
		onChange: (value: number) => void;
	}
	let { value, written, onChange }: Props = $props();

	const spots = Array.from({ length: TIME_TRACK_SPOTS }, (_, i) => i + 1);
</script>

<div
	class="border-primary-500 dark:border-primary-400 grid max-w-md border-2"
	style="grid-template-columns: repeat({TIME_TRACK_ROW}, minmax(0, 1fr))"
>
	{#each spots as n (n)}
		{@const ticked = n <= value}
		<button
			type="button"
			aria-label={m.archive_time_set({ n })}
			aria-pressed={ticked}
			class={[
				'border-primary-300 dark:border-primary-600 relative flex aspect-square cursor-pointer flex-col border text-left',
				ticked
					? 'bg-secondary-500/20 hover:bg-secondary-500/30'
					: 'hover:bg-primary-200/60 dark:hover:bg-primary-700/50'
			]}
			onclick={() => onChange(n === value ? n - 1 : n)}
		>
			<span class="flex items-start justify-between p-0.5">
				<span
					class={[
						'flex size-3.5 items-center justify-center border text-[0.6rem] leading-none',
						ticked
							? 'border-secondary-600 bg-secondary-600 dark:border-secondary-400 dark:bg-secondary-400 text-white dark:text-black'
							: 'border-primary-500 dark:border-primary-400'
					]}
					aria-hidden="true">{ticked ? '✓' : ''}</span
				>
				<span class="text-primary-700 dark:text-primary-200 text-xs tabular-nums">{n}</span>
			</span>
			{#if TIME_TRACK_MARKS[n] || written?.get(n)}
				<span class="flex flex-1 items-center justify-center gap-1 leading-none" aria-hidden="true">
					{#if TIME_TRACK_MARKS[n]}
						<span class="text-lg font-bold text-black dark:text-white">{TIME_TRACK_MARKS[n]}</span>
					{/if}
					{#if written?.get(n)}
						<span class="text-secondary-700 dark:text-secondary-300 text-base italic"
							>{written.get(n)?.join(' ')}</span
						>
					{/if}
				</span>
			{/if}
		</button>
	{/each}
</div>
