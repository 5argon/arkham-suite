<!-- @component The most-run assets, events and skills side by side, each list linking to its type's page. -->
<script lang="ts">
	import { CARD_TYPES, type PlayerCardType } from '$lib/campaign/decks/card-identity';
	import { topBy, type CardRank } from '$lib/campaign/decks/card-views';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		CardLineList,
		COUNT_MUTED,
		SectionLabel,
		TimesCount,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		byType,
		count
	}: {
		/** The cards the decks ran, per card type. */
		byType: Record<PlayerCardType, CardRank[]>;
		count: number;
	} = $props();

	const ctx = getProfileContext();
	const columns = $derived(
		CARD_TYPES.map((type) => ({
			type,
			items: topBy(byType[type], (r) => r.stat.decks, count).map((r) => ({
				code: r.card.code,
				decks: r.stat.decks
			}))
		}))
	);
	const any = $derived(columns.some((c) => c.items.length));
</script>

{#if any}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-4 @2xl:grid-cols-3">
			{#each columns as col (col.type)}
				<div class="min-w-0">
					<SectionLabel variant="heading">
						<a href="{ctx.base}/cards/{col.type}" class="hover:underline">
							{m.framework_link_to({ label: m.decks_type({ type: col.type }) })}
						</a>
					</SectionLabel>
					<CardLineList items={col.items} align="right" key={(item) => item.code}>
						{#snippet trailing(item)}<TimesCount value={item.decks} class={COUNT_MUTED} />{/snippet}
					</CardLineList>
				</div>
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
