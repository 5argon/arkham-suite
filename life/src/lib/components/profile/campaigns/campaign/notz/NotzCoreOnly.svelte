<!-- @component Core Set only clears out of all clears, then each of those plays, newest first: where it was played and the profile's investigators. -->
<script lang="ts">
	import type { CampaignNotz } from '$lib/campaign/campaigns/notz';
	import type { PlayRef } from '$lib/campaign/records/play-ref';
	import { cardByCode } from '$lib/card-data';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		CappedList,
		HoverTip,
		HoverTipState,
		PlayedIn,
		ROW_DIVIDER,
		StatNumbers,
		TipCardSquare,
		WidgetEmpty,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { blob: notz }: CampaignWidgetProps<CampaignNotz> = $props();

	const purist = $derived(notz?.purist);
	const profile = getProfileContext();
	const titles = $derived(
		new Map((profile.payload?.campaigns ?? []).map((c) => [c.id, c.title] as const))
	);
	const campaignOf = (p: PlayRef) => ({
		id: p.campaignId,
		campaignCode: 'notz',
		title: (p.campaignId && titles.get(p.campaignId)) ?? null,
		difficulty: p.difficulty
	});
	const tip = new HoverTipState();
</script>

{#if notz?.wins}
	<div class="space-y-4">
		<StatNumbers
			rows={[
				[
					{ tally: purist?.coreOnlyClears, label: m.campaign_notz_purist_clears() },
					{ value: notz.wins, label: m.campaign_notz_purist_total_clears() }
				]
			]}
		/>
		{#if purist?.plays.length}
			<CappedList items={purist.plays} limit={5} modalTitle={m.widget_notz_core_only()}>
				{#snippet list(shown)}
					<ul class={ROW_DIVIDER}>
						{#each shown as p, i (i)}
							<li class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
								<PlayedIn campaign={campaignOf(p)} date={p.date} named {tip} />
								<span class="flex flex-wrap gap-1">
									{#each p.investigators as code (code)}
										{@const card = cardByCode(code)}
										{#if card}<TipCardSquare {card} {tip} small />{/if}
									{/each}
								</span>
							</li>
						{/each}
					</ul>
				{/snippet}
			</CappedList>
		{/if}
		<WidgetNote>{m.campaign_notz_purist_desc()}</WidgetNote>
	</div>
	<HoverTip {tip} />
{:else}
	<WidgetEmpty>{m.campaign_notz_purist_empty()}</WidgetEmpty>
{/if}
