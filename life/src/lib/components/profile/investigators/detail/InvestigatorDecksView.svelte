<!-- @component Every deck the subject played with an investigator: campaign, date, difficulty, upgrades, XP and how it ended. -->
<script lang="ts">
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
	import { campaignName } from '$lib/database/record-names';
	import { deckOptionsLabel, type DeckListing } from '$lib/campaign/decks/deck-views';
	import { difficultyAbbr } from '$lib/campaign/utils/difficulty';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import {
		FinishDate,
		OutcomeFace,
		WidgetEmpty,
		WidgetNote,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		listing
	}: {
		/** A deck of a campaign that is not listed on the profile stays out of the list, not out of
		 *  the sums. A free deck is listed without a campaign. */
		listing: DeckListing;
	} = $props();

	const listed = $derived(listing.listed);
	const number = `${widgetTableCell} text-right tabular-nums text-black dark:text-white`;

	const OUTCOME = {
		cleared: { kind: 'win', label: m.investigators_outcome_won },
		special: { kind: 'special', label: m.investigators_outcome_special },
		attempted: { kind: 'loss', label: m.investigators_outcome_lost }
	} as const;
</script>

{#if listed.length}
	<WidgetTable
		columns={[
			{ label: m.investigators_col_campaign() },
			{ label: m.investigators_col_deck() },
			{ label: m.investigators_col_difficulty() },
			{ label: m.investigators_col_upgrades(), align: 'right' },
			{ label: m.investigators_col_xp(), align: 'right' },
			{ label: m.investigators_col_ending(), align: 'right' }
		]}
		rows={listed}
		key={(d) => d.id}
	>
		{#snippet row(d)}
			{@const outcome = d.outcome ? OUTCOME[d.outcome] : null}
			<td class={widgetTableCell}>
				{#if d.campaign}
					<div class="flex items-start gap-2">
						<CampaignBadge campaignCode={d.campaign.code} size="sm" />
						<div class="min-w-0">
							<p class="leading-snug font-medium text-black dark:text-white">{d.campaign.title}</p>
							<p class="text-primary-500 text-xs">
								{campaignName(d.campaign.code)} · <FinishDate ms={d.date} />
							</p>
						</div>
					</div>
				{:else}
					<p class="text-primary-700 dark:text-primary-200 leading-snug">
						{m.shared_deck_no_campaign()}
					</p>
					{#if d.date != null}
						<p class="text-primary-500 text-xs"><FinishDate ms={d.date} /></p>
					{/if}
				{/if}
			</td>
			<td class="{widgetTableCell} text-primary-700 dark:text-primary-200">
				{d.name || '—'}
				{#if d.parallel}
					<span class="text-primary-500 text-xs"
						>· {m.investigators_deck_parallel({ side: d.parallel })}</span
					>
				{/if}
				{#if d.options}
					<span class="text-primary-500 text-xs">· {deckOptionsLabel(d.options)}</span>
				{/if}
			</td>
			<td class="{widgetTableCell} text-primary-700 dark:text-primary-200 whitespace-nowrap">
				{d.campaign ? difficultyAbbr(d.campaign.difficulty) : '—'}
				{#if d.campaign?.playerCount}
					<span class="text-primary-500 inline-flex items-center gap-1 text-xs"
						>· <PlayerCount
							players={d.campaign.playerCount}
							multiHanded={d.campaign.multiHanded}
						/></span
					>
				{/if}
			</td>
			<td class={number}>{d.totals.lists ? d.upgrades : '—'}</td>
			<td class={number}>{d.totals.lists ? d.xp : '—'}</td>
			<td class="{widgetTableCell} text-right whitespace-nowrap">
				<span class="inline-flex items-center gap-1.5">
					{#if d.fate}
						<span class="text-primary-500 text-xs"
							>{m.investigators_deck_fate({ fate: d.fate })}</span
						>
					{/if}
					<OutcomeFace
						kind={outcome?.kind ?? null}
						label={outcome ? outcome.label() : m.investigators_outcome_none()}
					/>
				</span>
			</td>
		{/snippet}
	</WidgetTable>
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
{#if listing.hidden > 0}
	<WidgetNote>{m.investigators_decks_hidden({ count: listing.hidden })}</WidgetNote>
{/if}
{#if listing.standalone > 0}
	<WidgetNote>{m.investigators_decks_standalone({ count: listing.standalone })}</WidgetNote>
{/if}
