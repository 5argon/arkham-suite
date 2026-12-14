<!-- @component The supplies by cost, cheapest first, each with how many the subject's investigators bought at the start of the campaign and at Threads of Fate (Extra) and how many times they still had it listed when the campaign ended (the log crosses off what was used); the supply points spent and left unspent, the campaigns that bought nothing, the plays where one investigator left the most points unspent, and the achievement for that. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import { itemLabel, loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		COUNT_ACCENT,
		DecksButton,
		DecksModal,
		DecksModalState,
		StatNumbers,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { playCountedDecks } from '../play-decks';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const log = loadCampaignLog('tfa');
	/** The supply sheet's items by cost, then in sheet order. */
	const items = (
		(log?.db.sections.find((s) => s.id === 'supplies')?.items ?? []) as {
			id: string;
			cost?: number;
		}[]
	)
		.map((it, order) => ({ id: it.id, cost: it.cost ?? 0, order }))
		.sort((a, b) => a.cost - b.cost || a.order - b.order);
	const bought = $derived(tfa?.suppliesBought);
	/** The purchase columns are Extra. */
	const purchases = $derived(!ctx.logOnly && !!bought?.recorded.total);
	const profile = getProfileContext();
	const modal = new DecksModalState();
	/** Who bought `id` at `when`: their decks, each with how many. */
	const buyersOf = (id: string, when: 'start' | 'threads', title: string) => () => {
		const decks = playCountedDecks(profile?.payload, bought?.buyers[id]?.[when] ?? []);
		return {
			title,
			summary: m.campaign_tfa_supplies_purchased_by({
				count: decks.listed.length + decks.hidden
			}),
			decks
		};
	};
	const columns = $derived([
		{ label: m.campaign_tfa_supplies_col_cost(), align: 'right' as const },
		{ label: m.campaign_tfa_supplies_col_supply() },
		...(purchases
			? [
					{ label: m.campaign_tfa_supplies_col_start(), align: 'right' as const },
					{ label: m.campaign_tfa_supplies_col_threads(), align: 'right' as const }
				]
			: []),
		{ label: m.campaign_tfa_supplies_col_listed(), align: 'right' as const }
	]);
</script>

<div class="space-y-4">
	{#if purchases}
		<StatNumbers
			rows={[
				[
					{ value: bought?.pointsSpent, label: m.campaign_tfa_supplies_points() },
					{ value: bought?.pointsWasted, label: m.campaign_tfa_supplies_wasted() },
					{ tally: bought?.boughtNothing, label: m.campaign_tfa_supplies_nothing() }
				]
			]}
		/>
	{/if}
	{#if tfa?.suppliesRuns || purchases}
		<WidgetTable {columns} rows={items} key={(it) => it.id}>
			{#snippet row(it, i)}
				{@const first = i === 0 || items[i - 1].cost !== it.cost}
				<td
					class="{widgetTableCell} text-right tabular-nums {first
						? 'font-semibold text-black dark:text-white'
						: 'text-primary-300 dark:text-primary-600'}">{it.cost}</td
				>
				<td class="{widgetTableCell} text-black dark:text-white">
					{log ? itemLabel(log, it.id) : it.id}
				</td>
				{#if purchases}
					{#each ['start', 'threads'] as const as when (when)}
						{@const n = bought?.[when][it.id] ?? 0}
						{@const name = log ? itemLabel(log, it.id) : it.id}
						<td class="{widgetTableCell} text-right tabular-nums">
							{#if n && modal.available}
								<DecksButton
									label={name}
									{modal}
									content={buyersOf(
										it.id,
										when,
										`${name}: ${when === 'start' ? m.campaign_tfa_supplies_col_start() : m.campaign_tfa_supplies_col_threads()}`
									)}
									class="{COUNT_ACCENT} font-semibold">×{n}</DecksButton
								>
							{:else}
								<TimesCount value={n} />
							{/if}
						</td>
					{/each}
				{/if}
				<td class="{widgetTableCell} text-right tabular-nums">
					<TimesCount value={tfa?.supplies[it.id] ?? 0} />
				</td>
			{/snippet}
		</WidgetTable>
	{:else}
		<WidgetEmpty>{m.campaign_tfa_supplies_empty()}</WidgetEmpty>
	{/if}
	{#if purchases}
		<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
		<RankedPlaysTable
			top={bought?.mostWasted ?? []}
			heading={m.campaign_tfa_supplies_wasted_most()}
			scoreLabel={m.campaign_tfa_supplies_wasted_col()}
			cardsLabel={m.campaign_tfa_supplies_wasted_who()}
		/>
	{/if}
	<WidgetAchievements achievements={achievementsOf(ctx, ['who_needs_any_of_this_junk'])} />
</div>
<DecksModal {modal} />
