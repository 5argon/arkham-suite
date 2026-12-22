<!--
@component
A grid of investigators to read, in the rows of `InvestigatorPicker` without the picking: each row opens
the card's front and back in full screen.
-->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import CardMagnifiedModal from './CardMagnifiedModal.svelte';
	import InvestigatorSummary from './InvestigatorSummary.svelte';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import * as m from '../paraglide/messages.js';

	interface Prop {
		investigators: Card[];
		/**
		 * Skills at or above this value render emphasized.
		 */
		highlightStatsAtLeast?: number;
		/**
		 * Skills at or below this value render dimmed.
		 */
		dimStatsAtMost?: number;
	}
	const { investigators, highlightStatsAtLeast, dimStatsAtMost }: Prop = $props();

	let magnified = $state<Card | null>(null);
</script>

<div class="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
	{#each investigators as investigator (investigator.code)}
		<button
			type="button"
			class="investigator-read border-primary-300 dark:border-primary-700 bg-primary-200/50 dark:bg-primary-900/50 flex items-stretch overflow-hidden rounded-md border-2 text-left"
			aria-label={m.form_read_investigator_card({ investigator: investigator.name })}
			onclick={() => (magnified = investigator)}
		>
			<span class="flex min-w-0 flex-1 items-center px-2 py-1.5">
				<InvestigatorSummary {investigator} {highlightStatsAtLeast} {dimStatsAtMost} />
			</span>
			<span
				class="text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700 flex shrink-0 items-center border-l px-3"
			>
				<FaIcon icon={FaIconType.Magnify} />
			</span>
		</button>
	{/each}
</div>

<CardMagnifiedModal
	card={magnified}
	isShowing={magnified !== null}
	onClose={() => (magnified = null)}
/>

<style>
	.investigator-read {
		cursor: pointer;
	}

	.investigator-read:active {
		transform: scale(0.99);
	}

	.investigator-read:hover {
		background-color: var(--color-primary-100);
	}

	:global(.dark) .investigator-read:hover {
		background-color: var(--color-primary-800);
	}
</style>
