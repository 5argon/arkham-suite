<!-- @component The investigators most often in the same campaign as the subject's. -->
<script lang="ts">
	import type { CardCount } from '$lib/profile/profile-types';
	import { WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import InvestigatorRows from './InvestigatorRows.svelte';

	let { partners }: { partners: CardCount[] } = $props();
</script>

{#if partners.length}
	<InvestigatorRows items={partners}>
		{#snippet trailing(p)}
			<span class="text-primary-600 dark:text-primary-300 font-semibold">
				{m.investigators_partners_campaigns({ count: p.decks })}
			</span>
		{/snippet}
	</InvestigatorRows>
{:else}
	<WidgetEmpty>{m.investigators_partners_empty()}</WidgetEmpty>
{/if}
