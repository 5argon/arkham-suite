<!-- @component The most-run cards of each group side by side: classes, each list under its icon and linking to the class's page, or resource costs. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import { ArkhamIcon } from '@5argon/arkham-icon';
	import { CardClass, type ArkhamInlineIcon } from '@5argon/arkham-kohaku';
	import { ImageIconClass } from '@5argon/arkham-life-ui';
	import { topBy, type CardRank } from '$lib/campaign/decks/card-views';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		CardDeckCount,
		DecksModal,
		DecksModalState,
		CardLineList,
		SectionLabel,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		groups,
		count,
		decksRunning
	}: {
		/** The cards the decks ran, per group; a group with none is left out. */
		groups: { key: string; label: string; cls?: string; ranks: CardRank[] }[];
		count: number;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();

	const ctx = getProfileContext();
	const columns = $derived(
		groups.flatMap(({ ranks, ...group }) => {
			const items = topBy(ranks, (r) => r.stat.decks, count).map((r) => ({
				code: r.card.code,
				decks: r.stat.decks
			}));
			return items.length ? [{ ...group, items }] : [];
		})
	);
</script>

{#if columns.length}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-4 @2xl:grid-cols-3">
			{#each columns as col (col.key)}
				<div class="min-w-0">
					<SectionLabel variant="heading">
						{#if col.cls}
							<a
								href="{ctx.base}/cards/{col.cls}"
								class="{classTone(col.cls).text} inline-flex items-center gap-1.5 hover:underline"
							>
								{#if col.cls === CardClass.Neutral}
									<span class="flex"><ArkhamIcon icon={`[${col.cls}]` as ArkhamInlineIcon} /></span>
								{:else}
									<ImageIconClass cardClass={col.cls as CardClass} />
								{/if}
								{m.framework_link_to({ label: col.label })}
							</a>
						{:else}
							{col.label}
						{/if}
					</SectionLabel>
					<CardLineList items={col.items} align="right" key={(item) => item.code} hideCardTypeIcon>
						{#snippet trailing(item)}<CardDeckCount
								code={item.code}
								text="×{item.decks}"
								{modal}
								{decksRunning}
							/>{/snippet}
					</CardLineList>
				</div>
			{/each}
		</div>
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_decks_no_lists()}</WidgetEmpty>
{/if}
