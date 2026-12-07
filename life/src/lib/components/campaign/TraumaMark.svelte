<!-- @component The mark of a kind of trauma, as on the cards: health for physical, sanity for mental. -->
<script lang="ts">
	import { Health, Sanity } from '@5argon/arkham-icon';

	let { kind }: { kind: 'physical' | 'mental' } = $props();
</script>

<span
	aria-hidden="true"
	class="inline-flex text-[1.15em] leading-none {kind === 'physical'
		? 'text-red-700 dark:text-red-400'
		: 'text-blue-800 dark:text-blue-400'}"
>
	{#if kind === 'physical'}<Health />{:else}<Sanity />{/if}
</span>
