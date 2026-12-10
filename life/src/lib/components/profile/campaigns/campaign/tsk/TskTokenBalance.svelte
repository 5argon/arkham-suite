<!-- @component Tablet vs Elder Thing: the plays that ended with the most of each in the final chaos bag per difficulty with their bonus XP and the achievement at 4, and how often each swap was made. -->
<script lang="ts">
	import { ChaosToken } from '@5argon/arkham-kohaku';
	import { ChaosTokenDisplay } from '@5argon/arkham-life-ui';
	import type { CampaignTsk, TskRankedPlay } from '$lib/campaign/campaigns/tsk/profile';
	import { TSK_BAG_ACTS, type BagAct } from '$lib/campaign/campaigns/tsk/rules';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { TimesCount, WidgetEmpty } from '$lib/components/profile/_primitives';

	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import TskCountList from './TskCountList.svelte';
	import { tskBagActLabel } from './tsk-labels';

	let { blob: tsk, ctx }: CampaignWidgetProps<CampaignTsk> = $props();

	const bagRecorded = $derived(
		[...(tsk?.mostTablet ?? []), ...(tsk?.mostElderThing ?? [])].some((d) => d.plays.length > 0)
	);
	const boards = $derived([
		{
			id: 'tablet',
			top: tsk?.mostTablet ?? [],
			heading: m.campaign_tsk_token_most_tablet(),
			score: m.campaign_tsk_token_tablet_col()
		},
		{
			id: 'elder',
			top: tsk?.mostElderThing ?? [],
			heading: m.campaign_tsk_token_most_elder(),
			score: m.campaign_tsk_token_elder_col()
		}
	]);

	const acts = (kind: BagAct['kind']) =>
		TSK_BAG_ACTS.filter((a) => a.kind === kind).map((a) => ({
			id: a.id,
			label: tskBagActLabel(a),
			tally: tsk?.bagActCounts[a.id]
		}));
	const trustActs = $derived(acts('trust'));
	const deceptionActs = $derived(acts('deception'));
	const anyActs = $derived([...trustActs, ...deceptionActs].some((a) => a.tally?.total));
</script>

{#snippet coin(token: ChaosToken)}
	<span class="inline-flex text-sm"><ChaosTokenDisplay sealed={false} {token} hideLabel /></span>
{/snippet}

{#if bagRecorded || anyActs}
	<div class="@container space-y-4">
		{#if bagRecorded}
			{#each boards as b (b.id)}
				<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
				<RankedPlaysTable
					top={b.top}
					heading={b.heading}
					scoreLabel={b.score}
					extraLabel={m.campaign_tsk_token_bonus_xp()}
				>
					{#snippet extra(p)}<TimesCount
							value={(p as TskRankedPlay).bonusXp ?? 0}
							prefix="+"
						/>{/snippet}
				</RankedPlaysTable>
			{/each}
			<WidgetAchievements achievements={achievementsOf(ctx, ['trust_everybody', 'trust_nobody'])} />
		{/if}

		{#if anyActs}
			<div class="grid grid-cols-1 gap-4 @sm:grid-cols-2">
				<TskCountList rows={trustActs}>
					{#snippet heading()}
						<span class="inline-flex items-center gap-1">
							{m.campaign_tsk_acts_of_trust()} (+{@render coin(ChaosToken.TokenTablet)} / −{@render coin(
								ChaosToken.TokenElderThing
							)})
						</span>
					{/snippet}
				</TskCountList>
				<TskCountList rows={deceptionActs}>
					{#snippet heading()}
						<span class="inline-flex items-center gap-1">
							{m.campaign_tsk_acts_of_secrecy()} (−{@render coin(ChaosToken.TokenTablet)} / +{@render coin(
								ChaosToken.TokenElderThing
							)})
						</span>
					{/snippet}
				</TskCountList>
			</div>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tsk_token_empty()}</WidgetEmpty>
{/if}
