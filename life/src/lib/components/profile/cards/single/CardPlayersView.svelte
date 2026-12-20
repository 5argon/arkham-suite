<!-- @component A play group's members ranked by how many of their decks used a player card, out of those that could, each with the latest deck that did. -->
<script lang="ts">
	import { UserDisplay } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import type { MemberUsage } from '$lib/campaign/decks/single-card';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		DecksModal,
		DecksModalState,
		HoverTip,
		HoverTipState,
		PlayedIn,
		WidgetTable
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import UsedOutOf from './UsedOutOf.svelte';

	let { usage, campaigns }: { usage: MemberUsage[]; campaigns: boolean } = $props();

	const ctx = getProfileContext();
	const modal = new DecksModalState();
	const tip = new HoverTipState();
	const TEXT = 'text-black dark:text-white';
	/** The table's cell look, centred on the avatar's line. */
	const CELL = 'py-2 pr-3 align-middle';
	const columns = [
		{ label: m.cards_single_players_col_player() },
		{ label: m.cards_single_players_col_decks(), align: 'right' as const },
		{ label: m.cards_single_players_col_latest() }
	];
	const person = (u: MemberUsage) => ctx.payload?.subject.members[u.member];
</script>

<WidgetTable {columns} rows={usage} key={(u) => u.member}>
	{#snippet row(u)}
		{@const who = person(u)}
		<td class="{CELL} {TEXT}">
			<UserDisplay
				username={who?.name ?? ''}
				card={who?.iconCardCode ? (cardByCode(who.iconCardCode) ?? null) : null}
				size="sm"
			/>
		</td>
		<td class="{CELL} {TEXT} text-right tabular-nums">
			{#if u.decks.length}
				<UsedOutOf
					decks={u.withCard}
					total={u.decks.length}
					title={who?.name ?? ''}
					{modal}
					{campaigns}
				/>
			{:else}—{/if}
		</td>
		<td class="{CELL} {TEXT}">
			{#if u.withCard[0]}
				{@const latest = u.withCard[0]}
				<PlayedIn
					investigator={latest.investigator}
					campaign={campaigns && latest.campaign
						? { ...latest.campaign, id: latest.campaignId }
						: null}
					date={latest.date}
					{tip}
				/>
			{:else}
				<span class="text-primary-500 dark:text-primary-400">{m.cards_single_players_unused()}</span
				>
			{/if}
		</td>
	{/snippet}
</WidgetTable>
<HoverTip {tip} />
<DecksModal {modal} />
