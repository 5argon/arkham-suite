<!-- @component Every deck the subject played with an investigator: campaign, date, difficulty, upgrades, XP and how it ended; only the date, upgrades and XP while the profile hides campaigns. -->
<script lang="ts">
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
	import { campaignName, playTitle } from '$lib/database/record-names';
	import { ParallelSides } from '@5argon/arkham-life-ui';
	import { deckOptionsLabel, type DeckListing } from '$lib/campaign/decks/deck-views';
	import { difficultyAbbr } from '$lib/campaign/utils/difficulty';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import {
		FinishDate,
		HoverTip,
		HoverTipState,
		MemberAvatar,
		OutcomeFace,
		WidgetEmpty,
		WidgetNote,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import * as m from '$lib/paraglide/messages.js';

	let {
		listing,
		campaigns
	}: {
		/** A deck of a campaign that is not listed on the profile stays out of the list, not out of
		 *  the sums. A free deck is listed without a campaign. */
		listing: DeckListing;
		/** Show what comes from campaign records (wins, endings); off while campaigns are hidden. */
		campaigns: boolean;
	} = $props();

	const tip = new HoverTipState();
	const dates = profileDates();

	const listed = $derived(listing.listed);
	/** Without names, the column is for whose deck it is and how it was built. */
	const deckColumn = $derived(
		listed.some((d) => d.name !== null || d.member !== undefined || d.parallel || d.options)
	);
	const number = `${widgetTableCell} text-right tabular-nums text-black dark:text-white`;

	const OUTCOME = {
		cleared: { kind: 'win', label: m.investigators_outcome_won },
		special: { kind: 'special', label: m.investigators_outcome_special },
		attempted: { kind: 'loss', label: m.investigators_outcome_lost }
	} as const;
</script>

{#if listed.length}
	<WidgetTable
		columns={campaigns
			? [
					{ label: m.investigators_col_campaign() },
					...(deckColumn ? [{ label: m.investigators_col_deck() }] : []),
					{ label: m.investigators_col_difficulty() },
					{ label: m.investigators_col_upgrades(), align: 'right' },
					{ label: m.investigators_col_xp(), align: 'right' },
					{ label: m.investigators_col_ending(), align: 'right' }
				]
			: [
					...(dates.shown ? [{ label: m.investigators_col_date() }] : []),
					...(deckColumn ? [{ label: m.investigators_col_deck() }] : []),
					{ label: m.investigators_col_upgrades(), align: 'right' },
					{ label: m.investigators_col_xp(), align: 'right' }
				]}
		rows={listed}
		key={(d) => d.id}
	>
		{#snippet row(d)}
			{@const outcome = d.outcome ? OUTCOME[d.outcome] : null}
			{#if campaigns || dates.shown}
				<td class={widgetTableCell}>
					{#if !campaigns}
						<FinishDate ms={d.date} />
					{:else if d.campaign}
						<div class="flex items-start gap-2">
							<CampaignBadge campaignCode={d.campaign.code} size="sm" />
							<div class="min-w-0">
								<p class="leading-snug font-medium text-black dark:text-white">
									{playTitle(d.campaign.title, d.campaign.code)}
								</p>
								<p class="text-primary-500 text-xs">
									{#if d.campaign.title}{campaignName(d.campaign.code)}{dates.shown
											? ' ·'
											: ''}{/if}
									<FinishDate ms={d.date} />
								</p>
							</div>
						</div>
					{:else}
						<p class="text-primary-700 dark:text-primary-200 leading-snug">
							{m.shared_deck_no_campaign()}
						</p>
						{#if dates.shown && d.date != null}
							<p class="text-primary-500 text-xs"><FinishDate ms={d.date} /></p>
						{/if}
					{/if}
				</td>
			{/if}
			{#if deckColumn}
				<td class="{widgetTableCell} text-primary-700 dark:text-primary-200">
					<div class="flex items-start gap-2">
						<MemberAvatar member={d.member} {tip} />
						<div class="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
							{#if d.name !== null}<span class="min-w-0">{d.name || '—'}</span>{/if}
							<ParallelSides
								front={d.parallel === 'front' || d.parallel === 'both'}
								back={d.parallel === 'back' || d.parallel === 'both'}
							/>
							{#if d.options}
								<span class="text-primary-500 text-xs">{deckOptionsLabel(d.options)}</span>
							{/if}
						</div>
					</div>
				</td>
			{/if}
			{#if campaigns}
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
			{/if}
			<td class={number}>{d.totals.lists ? d.upgrades : '—'}</td>
			<td class={number}>{d.totals.lists ? d.xp : '—'}</td>
			{#if campaigns}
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
			{/if}
		{/snippet}
	</WidgetTable>
	<HoverTip {tip} />
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
{#if campaigns && listing.hidden > 0}
	<WidgetNote>{m.investigators_decks_hidden({ count: listing.hidden })}</WidgetNote>
{/if}
{#if campaigns && listing.standalone > 0}
	<WidgetNote>{m.investigators_decks_standalone({ count: listing.standalone })}</WidgetNote>
{/if}
