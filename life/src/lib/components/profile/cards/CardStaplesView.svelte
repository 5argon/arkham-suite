<!-- @component The most-run assets, events and skills side by side, each under its card type icon, which can link to its type's page. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import { CardTypeIcon } from '@5argon/arkham-life-ui';
	import { CardType } from '@5argon/arkham-kohaku';
	import { CARD_TYPES, type PlayerCardType } from '$lib/campaign/decks/card-identity';
	import { topBy, type CardRank } from '$lib/campaign/decks/card-views';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		CardDeckCount,
		DecksModal,
		DecksModalState,
		CardLineList,
		SectionLabel,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		byType,
		count,
		decksRunning,
		linked = true
	}: {
		/** The cards the decks ran, per card type. */
		byType: Record<PlayerCardType, CardRank[]>;
		count: number;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
		/** Whether a type's name links to its page. */
		linked?: boolean;
	} = $props();

	const modal = new DecksModalState();

	const ctx = getProfileContext();
	const CARD_TYPE: Record<PlayerCardType, CardType> = {
		asset: CardType.Asset,
		event: CardType.Event,
		skill: CardType.Skill
	};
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
						{#if linked}
							<a
								href="{ctx.base}/cards/{col.type}"
								class="inline-flex items-center gap-1.5 hover:underline"
							>
								<CardTypeIcon cardType={CARD_TYPE[col.type]} />
								{m.framework_link_to({ label: m.cards_decks_type({ type: col.type }) })}
							</a>
						{:else}
							<span class="inline-flex items-center gap-1.5">
								<CardTypeIcon cardType={CARD_TYPE[col.type]} />
								{m.cards_decks_type({ type: col.type })}
							</span>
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
