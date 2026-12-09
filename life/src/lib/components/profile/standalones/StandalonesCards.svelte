<!-- @component Every story asset and reward card the listed standalones can add to a deck, as small squares side by side by the release date of their products, lit once earned with how many times; hovering names the standalone and the difficulties. How many were earned leads it. -->
<script lang="ts">
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import type { StandaloneCardGroup } from '$lib/campaign/standalones/standalone-cards';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import { cardByCode } from '$lib/card-data';
	import {
		CardSquares,
		UsedShare,
		WidgetEmpty,
		type CardSquareItem
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { groups }: { groups: StandaloneCardGroup[] } = $props();

	/** Each card once, in the order of its standalone. */
	const items = $derived.by((): CardSquareItem[] => {
		const seen = new Set<string>();
		return groups.flatMap((g) =>
			g.cards.flatMap((c): CardSquareItem[] => {
				if (seen.has(c.code)) return [];
				seen.add(c.code);
				const from = c.from ? cardByCode(c.from)?.name : null;
				const times = tallyDetail(c.tally ?? undefined, m.standalones_cards_never, (t) =>
					m.standalones_cards_times({ times: t })
				);
				return [
					{
						code: c.code,
						count: c.tally?.total ?? 0,
						detail: [g.tile.name, from, times].filter(Boolean).join(' · ')
					}
				];
			})
		);
	});
	const earned = $derived(items.filter((i) => i.count > 0).length);
</script>

{#if items.length}
	<div class="space-y-3">
		<UsedShare
			played={earned}
			total={items.length}
			text={m.standalones_cards_coverage({
				played: earned,
				total: items.length,
				percent: sharePercent({ played: earned, total: items.length })
			})}
			frames
		/>
		<CardSquares {items} />
	</div>
{:else}
	<WidgetEmpty>{m.standalones_cards_empty()}</WidgetEmpty>
{/if}
