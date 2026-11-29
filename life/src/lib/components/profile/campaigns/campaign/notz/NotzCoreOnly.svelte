<!-- @component Core-Set-only clears out of all clears, and the investigators who achieved them. -->
<script lang="ts">
	import type { CampaignNotz } from '$lib/campaign/campaigns/notz';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import { cardByCode } from '$lib/card-data';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		InvestigatorPortrait,
		StatNumbers,
		WidgetEmpty,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { blob: notz }: CampaignWidgetProps<CampaignNotz> = $props();

	const purist = $derived(notz?.purist);
	const investigators = $derived(
		(purist?.investigators ?? []).map(({ code, clears }) => ({
			code,
			count: clears.total,
			title: `${cardByCode(code)?.name ?? code} — ${tallyDetail(
				clears,
				() => '',
				(times) => m.campaign_notz_purist_inv_detail({ times })
			)}`
		}))
	);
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
		{#if investigators.length}
			<div class="flex flex-wrap justify-center gap-2">
				{#each investigators as inv (inv.code)}
					<InvestigatorPortrait
						code={inv.code}
						size="h-16 w-16"
						badge={inv.count}
						title={inv.title}
					/>
				{/each}
			</div>
		{/if}
		<WidgetNote>{m.campaign_notz_purist_desc()}</WidgetNote>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_notz_purist_empty()}</WidgetEmpty>
{/if}
