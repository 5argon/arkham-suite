<!-- @component A card of an Earned Story Assets/Weaknesses box, with a line drawn through it once it is crossed off. -->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import { CardLine } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	let { card, crossed = false }: { card: Card; crossed?: boolean } = $props();
</script>

<div
	class={[
		'relative w-fit max-w-full min-w-0',
		crossed &&
			'after:border-primary-700 dark:after:border-primary-200 after:absolute after:inset-x-0 after:top-1/2 after:border-t'
	]}
>
	<div class={crossed ? 'opacity-50' : undefined}><CardLine {card} hideQuantity /></div>
	{#if crossed}<span class="sr-only">{m.archive_story_cards_crossed()}</span>{/if}
</div>
