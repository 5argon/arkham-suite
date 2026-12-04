<!--
@component
Which sides of an investigator are the parallel printing, as the two sides side by side. Nothing when
neither is.
-->
<script lang="ts">
	import clsx from 'clsx';
	import * as m from '../paraglide/messages.js';

	interface Prop {
		front: boolean;
		back: boolean;
	}

	const { front, back }: Prop = $props();

	const side = (parallel: boolean) =>
		clsx(
			'cursor-default px-1 py-0.5 select-none',
			parallel ? 'bg-primary-950 text-white' : 'bg-primary-200 text-black'
		);
</script>

{#if front || back}
	<div class="flex items-center justify-center text-center text-[0.5rem] leading-none">
		<div class={clsx('rounded-l', side(front))}>
			{front ? m.card_parallel_front() : m.card_regular_front()}
		</div>
		<div class={clsx('rounded-r', side(back))}>
			{back ? m.card_parallel_back() : m.card_regular_back()}
		</div>
	</div>
{/if}
