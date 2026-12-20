<!-- @component Yig's Fury: the lifetime total and the plays Ichtaca refused, the plays with the most and the fewest Fury per difficulty with the Depths of Yoth agenda each seeds, and its achievements. -->
<script lang="ts">
	import { depthsAgendaFor, type CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { depthsAgendaLabel } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const v = $derived(tfa?.vengeance);
	const FURY_ACHIEVEMENTS = ['dont_tread_on_me', 'bane_of_yig', 'why_did_it_have_to_be_snakes'];
</script>

{#snippet agenda(p: { score: number })}
	<span class="text-primary-600 dark:text-primary-300 whitespace-nowrap"
		>{depthsAgendaLabel(depthsAgendaFor(p.score))}</span
	>
{/snippet}

<div class="space-y-4">
	<StatNumbers
		rows={[
			[
				{ value: v?.lifetime ?? 0, label: m.campaign_tfa_vengeance_lifetime() },
				{ tally: v?.ichtacaRefused, label: m.campaign_tfa_vengeance_refused() }
			]
		]}
	/>
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={v?.most ?? []}
		heading={m.campaign_tfa_vengeance_max()}
		scoreLabel={m.campaign_tfa_vengeance_col_fury()}
		extraLabel={m.campaign_tfa_vengeance_col_agenda()}
		extra={agenda}
	/>
	<RankedPlaysTable
		top={v?.fewest ?? []}
		heading={m.campaign_tfa_vengeance_min()}
		scoreLabel={m.campaign_tfa_vengeance_col_fury()}
		extraLabel={m.campaign_tfa_vengeance_col_agenda()}
		extra={agenda}
	/>
	<WidgetAchievements achievements={achievementsOf(ctx, FURY_ACHIEVEMENTS)} />
</div>
