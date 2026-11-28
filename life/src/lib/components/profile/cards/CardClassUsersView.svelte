<!-- @component The investigators who ran the most cards of a class, with those outside the class marked. -->
<script lang="ts">
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import InvestigatorRows from '$lib/components/profile/investigators/InvestigatorRows.svelte';
	import { WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		careers,
		cls,
		count = 8
	}: { careers: InvestigatorCareer[]; cls: string; count?: number } = $props();

	const users = $derived(
		careers
			.filter((c) => (c.classCards[cls] ?? 0) > 0)
			.sort((a, b) => (b.classCards[cls] ?? 0) - (a.classCards[cls] ?? 0) || b.decks - a.decks)
			.slice(0, count)
	);
</script>

{#if users.length}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-8 @2xl:grid-cols-2">
			{#each [users.slice(0, Math.ceil(users.length / 2)), users.slice(Math.ceil(users.length / 2))] as half, i (i)}
				<InvestigatorRows
					items={half}
					caption={(c) =>
						c.cls === cls
							? m.cards_decks({ count: c.decks })
							: m.cards_class_users_splash({
									cls: m.shared_class({ class: c.cls }),
									decks: m.cards_decks({ count: c.decks })
								})}
				>
					{#snippet trailing(c)}
						<span class="text-primary-600 dark:text-primary-300 font-semibold">
							{m.cards_class_users_cards({ count: c.classCards[cls] ?? 0 })}
						</span>
					{/snippet}
				</InvestigatorRows>
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.cards_none_run()}</WidgetEmpty>
{/if}
