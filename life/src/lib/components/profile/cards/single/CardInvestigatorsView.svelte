<!-- @component The investigators who can take a player card, lit with how many of their decks ran it, and the share of them that did. -->
<script lang="ts">
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import type { CardInvestigator } from '$lib/campaign/decks/single-card';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		HoverTip,
		HoverTipState,
		InvestigatorSquare,
		UsedShare,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { investigators }: { investigators: CardInvestigator[] } = $props();

	const ctx = getProfileContext();
	const tip = new HoverTipState();
	const played = $derived(investigators.filter((i) => i.decks.length > 0).length);
	const total = $derived(investigators.length);
</script>

{#if total}
	<div class="space-y-3">
		<UsedShare
			{played}
			{total}
			text={m.cards_single_investigators_share({
				played,
				total,
				percent: sharePercent({ played, total })
			})}
			frames
		/>
		<div class="flex flex-wrap gap-1">
			{#each investigators as i (i.code)}
				<InvestigatorSquare
					code={i.code}
					href="{ctx.base}/investigators/{investigatorSlug(i.code)}"
					count={i.decks.length || null}
					dim={i.decks.length === 0}
					detail={m.cards_single_decks_count({ count: i.decks.length })}
					{tip}
				/>
			{/each}
		</div>
	</div>
	<HoverTip {tip} />
{:else}
	<WidgetEmpty>{m.cards_single_investigators_none()}</WidgetEmpty>
{/if}
