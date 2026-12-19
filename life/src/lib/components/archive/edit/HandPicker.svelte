<!--
@component
Which hand of a multi-handed solo played a deck: 1 to 4 in one small bar. Pressing the chosen number
again takes it off.
-->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		hand: number | undefined;
		onChange: (hand: number | null) => void;
	}
	let { hand, onChange }: Props = $props();

	const HANDS = [1, 2, 3, 4];
</script>

<div
	role="group"
	aria-label={m.archive_deck_hand()}
	class="text-primary-700 dark:text-primary-300 flex items-center gap-2 text-xs font-semibold"
>
	<span aria-hidden="true">{m.archive_deck_hand()}</span>
	<div
		class="border-primary-300 dark:border-primary-600 divide-primary-300 dark:divide-primary-600 flex divide-x overflow-hidden rounded-md border"
	>
		{#each HANDS as n (n)}
			{@const chosen = n === hand}
			<button
				type="button"
				aria-label="{m.archive_deck_hand()} {n}"
				aria-pressed={chosen}
				class="size-7 cursor-pointer tabular-nums {chosen
					? 'bg-primary-600 dark:bg-primary-200 text-white dark:text-black'
					: 'bg-primary-50 dark:bg-primary-800 hover:bg-primary-200 dark:hover:bg-primary-700 text-black dark:text-white'}"
				onclick={() => onChange(chosen ? null : n)}>{n}</button
			>
		{/each}
	</div>
</div>
