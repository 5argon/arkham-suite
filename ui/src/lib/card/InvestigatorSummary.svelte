<!--
@component
An investigator as the deck banner's left side shows them: the name line, health, sanity and skills.
-->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import CardLine from './CardLine.svelte';
	import HealthSanity from './HealthSanity.svelte';
	import ImageIconCommit from './ImageIconCommit.svelte';

	interface Prop {
		investigator: Card;
		/**
		 * Skills at or above this value render emphasized.
		 */
		highlightStatsAtLeast?: number;
		/**
		 * Skills at or below this value render dimmed.
		 */
		dimStatsAtMost?: number;
	}
	const { investigator, highlightStatsAtLeast, dimStatsAtMost }: Prop = $props();
</script>

<span class="flex min-w-0 flex-col items-start gap-1">
	<CardLine noReserveCardTypeIcon hideIcons card={investigator} />
	<span class="flex items-center gap-2">
		<HealthSanity health={investigator.health} sanity={investigator.sanity} />
		<ImageIconCommit
			card={investigator}
			highlightAtLeast={highlightStatsAtLeast}
			dimAtMost={dimStatsAtMost}
		/>
	</span>
</span>
