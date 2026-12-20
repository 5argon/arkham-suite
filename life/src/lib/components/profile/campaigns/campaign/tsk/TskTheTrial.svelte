<!-- @component The Trial: how often each Coterie member ended on each Congress vote, and the plays whose trial had the most nays over yeas per difficulty. -->
<script lang="ts">
	import { CardStrip } from '@5argon/arkham-life-ui';
	import type { CampaignTsk, TskRankedPlay } from '$lib/campaign/campaigns/tsk/profile';
	import { coterieVoteRows } from '$lib/campaign/campaigns/tsk/solver';
	import { cardByCode } from '$lib/card-data';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';

	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';

	let { blob: tsk, ctx }: CampaignWidgetProps<CampaignTsk> = $props();

	const VOTE_LABEL: Record<string, () => string> = {
		nay: m.campaign_tsk_vote_nay,
		yea: m.campaign_tsk_vote_yea,
		abstain: m.campaign_tsk_vote_abstain,
		silent: m.campaign_tsk_vote_silent,
		absent: m.campaign_tsk_vote_absent
	};

	const rows = $derived(
		coterieVoteRows().map((r, i, all) => ({
			...r,
			plays: tsk?.voteTransitions[r.member]?.[r.toVote],
			firstOfMember: i === 0 || all[i - 1].member !== r.member
		}))
	);
	const anyData = $derived(rows.some((r) => r.plays?.total));
</script>

{#snippet vote(v: string, lit: boolean)}
	<span class={lit ? 'font-semibold text-black dark:text-white' : 'text-primary-500'}
		>{VOTE_LABEL[v]?.()}</span
	>
{/snippet}

{#if anyData}
	<div class="space-y-4">
		<WidgetTable
			columns={[
				{ label: m.campaign_tsk_coterie_col_member() },
				{ label: m.campaign_tsk_coterie_col_change() },
				{ label: m.campaign_tsk_coterie_col_trigger() },
				{ label: m.campaign_tsk_coterie_col_times(), align: 'right' }
			]}
			{rows}
			key={(_, i) => i}
			compact
		>
			{#snippet row(r)}
				<td
					class="{widgetTableCell} align-middle font-semibold whitespace-nowrap text-black dark:text-white"
				>
					{#if r.firstOfMember}
						{@const card = r.cardCode ? cardByCode(r.cardCode) : undefined}
						<span class="flex items-center gap-2">
							{#if card}<span class="text-lg leading-none"><CardStrip {card} /></span>{/if}
							{r.memberName}
						</span>
					{/if}
				</td>
				<td class="{widgetTableCell} align-middle whitespace-nowrap">
					{#if r.isDefault}
						{@render vote(r.toVote, !!r.plays?.total)}
						<span class="text-primary-400 ml-1 text-xs"
							>({m.campaign_tsk_coterie_default_tag()})</span
						>
					{:else}
						<span class="text-primary-400">{VOTE_LABEL[r.defaultVote]?.()}</span>
						<span class="text-primary-300 dark:text-primary-600 mx-1">→</span>
						{@render vote(r.toVote, !!r.plays?.total)}
					{/if}
				</td>
				<td class="{widgetTableCell} text-primary-500 align-middle">{r.triggerLabel}</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums"
					><TimesCount tally={r.plays} /></td
				>
			{/snippet}
		</WidgetTable>

		<!-- Desi's vote needs an Extra answer, so the tally is left out under log-only. -->
		{#if tsk && !ctx.logOnly}
			<RankedPlaysTable
				top={tsk.mostNayOverYea}
				heading={m.campaign_tsk_coterie_most_nay()}
				scoreLabel={m.campaign_tsk_coterie_nay_col()}
				extraLabel={m.campaign_tsk_coterie_votes_col()}
			>
				{#snippet extra(p)}{@const v = (p as TskRankedPlay).votes}<span
						class="text-black tabular-nums dark:text-white"
						>{v
							? m.campaign_tsk_coterie_votes({ yea: v.yea, nay: v.nay, silent: v.silent })
							: '—'}</span
					>{/snippet}
			</RankedPlaysTable>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tsk_coterie_empty()}</WidgetEmpty>
{/if}
