<!-- @component The investigators who ran the most cards of a class, with those outside the class marked. -->
<script lang="ts">
	import { halves } from '$lib/campaign/decks/card-views';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { InvestigatorRows, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		users,
		cls
	}: {
		/** The investigators who ran the class's cards, most first. */
		users: InvestigatorCareer[];
		cls: string;
	} = $props();
</script>

{#if users.length}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-8 @2xl:grid-cols-2">
			{#each halves(users) as half (half[0]?.code ?? '')}
				<InvestigatorRows
					items={half}
					caption={(c) =>
						c.cls === cls
							? m.cards_decks({ count: c.decks })
							: m.cards_class_users_splash({
									cls: m.shared_class({ class: c.cls }),
									decks: m.cards_decks({ count: c.decks })
								})}
					figure={(c) => m.cards_class_users_cards({ count: c.classCards[cls] ?? 0 })}
				/>
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
