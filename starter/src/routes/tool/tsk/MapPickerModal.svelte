<script lang="ts">
	import type { CampaignState, PlanTrajectory } from '@5argon/arkham-tsk-solver';
	import { lockPageScroll } from '@5argon/arkham-life-ui';

	import * as m from '$lib/paraglide/messages.js';
	import TskMap from './TskMap.svelte';

	interface Props {
		open: boolean;
		onClose: () => void;
		trajectory: PlanTrajectory;
		/** Draw the planned course only through the first N steps (the route up to this step's departure). */
		untilStep: number;
		/** State this step departs from (its location is highlighted; its unlocks drive the hover preview). */
		fromState: CampaignState;
		onPick: (locationId: string) => void;
	}
	let { open, onClose, trajectory, untilStep, fromState, onPick }: Props = $props();

	// A drag that starts on the map and ends on the backdrop still clicks the backdrop, so only a
	// press that began on it closes the picker.
	let pressedBackdrop = false;
</script>

<svelte:window onkeydown={open ? (e) => e.key === 'Escape' && onClose() : undefined} />

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4"
		onpointerdown={(e) => (pressedBackdrop = e.target === e.currentTarget)}
		onclick={(e) => {
			if (pressedBackdrop && e.target === e.currentTarget) onClose();
			pressedBackdrop = false;
		}}
		role="presentation"
		{@attach lockPageScroll}
	>
		<div
			class="relative max-h-[92vh] w-full max-w-5xl overflow-auto rounded-lg bg-primary-50 p-4 shadow-2xl dark:bg-primary-950"
			onclick={(e) => e.stopPropagation()}
			role="dialog"
			aria-modal="true"
			tabindex="-1"
		>
			<div class="mb-2 flex items-center justify-between">
				<h3 class="text-lg text-primary-900 dark:text-primary-100">
					{m.tool_tsk_choose_destination()}
				</h3>
				<button
					class="px-2 text-xl text-primary-400 hover:text-primary-700"
					onclick={onClose}
					aria-label={m.tool_tsk_close()}>✕</button
				>
			</div>
			<p class="mb-2 text-xs italic text-primary-500 dark:text-primary-400">
				{m.tool_tsk_map_picker_help()}
			</p>
			<TskMap {trajectory} {untilStep} {fromState} onNodeClick={onPick} />
		</div>
	</div>
{/if}
