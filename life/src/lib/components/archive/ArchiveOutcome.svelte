<!-- @component A record's ending in the archive lists: its coloured icon, or a question mark when none is recorded; hovering names it. -->
<script lang="ts">
	import { FaIcon } from '@5argon/arkham-life-ui';
	import type { HoverTipState } from '$lib/components/profile/_primitives';
	import type { OutcomeLook } from './record-outcome';

	let {
		look,
		noneLabel,
		tip
	}: {
		look: OutcomeLook | null;
		/** Named on hover when no ending is recorded. */
		noneLabel: string;
		tip: HoverTipState;
	} = $props();

	const label = $derived(look?.label ?? noneLabel);
</script>

<span
	role="img"
	aria-label={label}
	onmouseenter={(e) => tip.showText(label, e)}
	onmouseleave={tip.hide}
	class={look?.cls ?? 'text-primary-400 dark:text-primary-500 text-xs font-semibold'}
>
	{#if look}
		<FaIcon icon={look.icon} duotone />
	{:else}
		?
	{/if}
</span>
