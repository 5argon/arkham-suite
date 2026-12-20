<script lang="ts">
	import type { SimStep } from '@5argon/arkham-tsk-solver';
	import * as m from '$lib/paraglide/messages.js';

	// Travel + clock readout for a step: how the cell got here, the clock on arrival, and — when the
	// stop costs time of its own — the clock after resolving it, before embarking to the next leg.
	let { step }: { step: SimStep } = $props();
	const departs = $derived(step.timeAfter !== step.entryTime);
</script>

<span class="inline-flex shrink-0 items-center gap-2 text-xs text-primary-400">
	{#if step.usedTicket}
		<span title={m.tool_tsk_ticket_warp_saves({ time: step.usedTicket.saved })}
			><i class="fa-solid fa-ticket"></i> {step.usedTicket.saved}</span
		>
	{:else if step.travelCost > 0}
		<span title={m.tool_tsk_travel_time({ time: step.travelCost })}
			><i class="fa-solid fa-route"></i> +{step.travelCost}</span
		>
	{/if}
	<span title={m.tool_tsk_clock_on_arrival()}
		><i class="fa-solid fa-clock"></i> {step.entryTime}</span
	>
	{#if departs}
		<span title={m.tool_tsk_clock_after_stop()}
			><i class="fa-solid fa-arrow-right-long"></i> {step.timeAfter}</span
		>
	{/if}
</span>
