<!--
@component
A line between parts of a page, plain or with a diamond in the middle.
-->
<script module lang="ts">
	export type DividerType = 'simple' | 'diamond';
</script>

<script lang="ts">
	interface Prop {
		type?: DividerType;
	}
	const { type = 'simple' }: Prop = $props();
</script>

{#if type === 'simple'}
	<div class="border-secondary-500 dark:border-secondary-700 mx-auto my-8 max-w-md border-t"></div>
{:else if type === 'diamond'}
	{#snippet line()}
		<div class=" border-secondary-500 dark:border-secondary-700 mx-2 w-32 border-t border-r"></div>
	{/snippet}

	<div class="my-2 flex items-center justify-center">
		{@render line()}
		<div
			class="bg-primary-400/30 dark:bg-primary-950/30 border-secondary-300 dark:border-secondary-700
            flex h-5 w-5 rotate-45 transform items-center justify-center"
		>
			<div class="bg-secondary-600 dark:bg-secondary-400 flex h-3 w-3 items-center justify-center">
				<div class="bg-secondary-400 dark:bg-secondary-700 h-1.5 w-1.5"></div>
			</div>
		</div>
		{@render line()}
	</div>
{/if}
