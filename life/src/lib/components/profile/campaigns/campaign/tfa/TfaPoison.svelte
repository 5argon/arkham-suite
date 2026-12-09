<!-- @component Poisoned as the subject's decks carried it: how often, each poisoning newest first, the campaigns never poisoned and those that ended poisoned, the plays where one investigator was poisoned the most times and carried it longest, and its achievement. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { CardThumb, StatNumbers, ThumbStats } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import PlayDeckList from '../PlayDeckList.svelte';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { TFA_POISONED_CODE } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const p = $derived(tfa?.poison);
</script>

<div class="space-y-4">
	<ThumbStats>
		{#snippet thumb()}<CardThumb code={TFA_POISONED_CODE} tone="danger" objectTop />{/snippet}
		<StatNumbers
			rows={[
				{
					keepEmpty: true,
					stats: [
						{ value: p?.total ?? 0, label: m.campaign_tfa_poison_total() },
						{ tally: p?.neverPoisoned, label: m.campaign_tfa_poison_never() },
						{ tally: p?.finishedPoisoned, label: m.campaign_tfa_poison_finished() }
					]
				}
			]}
		/>
	</ThumbStats>
	{#if p?.poisonings.length}
		<PlayDeckList items={p.poisonings} title={m.campaign_tfa_poison_list_heading()} />
	{/if}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={p?.mostTimes ?? []}
		heading={m.campaign_tfa_poison_most_heading()}
		scoreLabel={m.campaign_tfa_poison_col_times()}
		cardsLabel={m.campaign_tfa_poison_col_who()}
	/>
	<RankedPlaysTable
		top={p?.longestCarried ?? []}
		heading={m.campaign_tfa_poison_longest_heading()}
		scoreLabel={m.campaign_tfa_poison_col_versions()}
		cardsLabel={m.campaign_tfa_poison_col_who()}
	/>
	<WidgetAchievements achievements={achievementsOf(ctx, ['built_up_an_immunity'])} />
</div>
