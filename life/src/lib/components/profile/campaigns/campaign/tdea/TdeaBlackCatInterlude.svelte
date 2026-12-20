<!-- @component The Black Cat, the interlude before The Search for Kadath: whether the dreamers grow weaker, and the first message given to the cat, each answer with where it sent the cat and the chaos token it added. -->
<script lang="ts">
	import { ChaosToken } from '@5argon/arkham-kohaku';
	import { ChaosTokenDisplay } from '@5argon/arkham-life-ui';
	import type { CampaignTdea, TdeaCatMessage } from '$lib/campaign/campaigns/tdea';
	import { logText } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		SectionLabel,
		StatNumbers,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { blob: tdea }: CampaignWidgetProps<CampaignTdea> = $props();

	const i = $derived(tdea?.blackCatInterlude);
	/** Each answer: the guide's words, where the cat went and the token it added to both bags. */
	const ANSWER: Record<
		TdeaCatMessage,
		{ text: () => string; cat: () => string; token?: ChaosToken }
	> = {
		black_cat_delivered_news: {
			text: m.campaign_tdea_interlude_news,
			cat: m.campaign_tde_cat_with_dream_quest,
			token: ChaosToken.TokenElderThing
		},
		black_cat_shared_knowledge_of_the_dreamlands: {
			text: m.campaign_tdea_interlude_dreamlands,
			cat: () => logText('tdea', 'campaign_notes.black_cat_has_a_hunch')
		},
		black_cat_warned_the_others: {
			text: m.campaign_tdea_interlude_warned,
			cat: m.campaign_tde_cat_with_web_of_dreams,
			token: ChaosToken.TokenTablet
		},
		threaten_black_cat: {
			text: m.campaign_tdea_interlude_threaten,
			cat: () => logText('tdea', 'campaign_notes.you_asked_for_it')
		}
	};
	const rows = $derived((i?.messages ?? []).map((r) => ({ ...r, ...ANSWER[r.id] })));
	const columns = [
		{ label: m.campaign_tdea_interlude_col_message() },
		{ label: m.campaign_tdea_interlude_col_cat() },
		{ label: m.campaign_tdea_interlude_col_token(), align: 'center' as const },
		{ label: m.campaign_tde_cat_col_given(), align: 'right' as const }
	];
	const hasData = $derived(
		rows.some((r) => r.plays.total) || !!i?.dreamersGrowWeaker.total || !!i?.dreamersAreStrong.total
	);
</script>

{#if hasData}
	<div class="space-y-4">
		<StatNumbers
			rows={[
				[
					{ tally: i?.dreamersGrowWeaker, label: m.campaign_tdea_interlude_weaker() },
					{ tally: i?.dreamersAreStrong, label: m.campaign_tdea_interlude_strong() }
				]
			]}
		/>
		<div>
			<SectionLabel variant="heading" align="center"
				>{m.campaign_tdea_interlude_message_heading()}</SectionLabel
			>
			<WidgetTable {columns} {rows} key={(r) => r.id}>
				{#snippet row(r)}
					<td class="{widgetTableCell} text-black italic dark:text-white">{r.text()}</td>
					<td class="{widgetTableCell} text-primary-600 dark:text-primary-300">{r.cat()}</td>
					<td class="{widgetTableCell} text-center">
						{#if r.token}<span class="text-xl"><ChaosTokenDisplay token={r.token} hideLabel /></span
							>{:else}<span class="text-primary-400">—</span>{/if}
					</td>
					<td class="{widgetTableCell} text-right tabular-nums">
						<TimesCount tally={r.plays} label={r.text()} />
					</td>
				{/snippet}
			</WidgetTable>
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tdea_interlude_empty()}</WidgetEmpty>
{/if}
