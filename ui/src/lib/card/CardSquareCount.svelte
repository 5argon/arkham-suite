<!--
@component
The row under a card square for its count, reserved even without one so every square takes the same
space.
-->
<script lang="ts">
	interface Prop {
		/**
		 * Hidden at 0 or null.
		 */
		count: number | string | null;
	}

	const { count }: Prop = $props();
</script>

<div class="mt-px flex h-4 w-full items-center justify-end">
	{#if count}
		<span
			class="bg-primary-100/90 dark:bg-primary-900/90 text-primary-700 dark:text-primary-200 min-w-[1rem] rounded px-1 text-center text-[10px] leading-4 font-bold whitespace-nowrap tabular-nums"
		>
			{count}
		</span>
	{/if}
</div>
