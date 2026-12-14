<!-- @component The latest five plays' routes through the three days (every one behind Show all), each with its difficulty: the scenario played at each of the five Day and Night spots as its icon, with its spot (D1, N1 … D3) under it, opening the play's log sheet. -->
<script lang="ts">
	import { FHV_ROUTE_SLOTS, type CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CappedList,
		FULL_ROW,
		Highscore,
		HoverTip,
		HoverTipState,
		IconTrack,
		PlayedIn,
		ScenarioSetIcon,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell,
		type IconTrackItem
	} from '$lib/components/profile/_primitives';
	import { scenarioIconSet } from '$lib/components/profile/_primitives/ScenarioSetIcon.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { fhvSlotName } from './fhv-labels';

	let { blob: fhv }: CampaignWidgetProps<CampaignFhv> = $props();

	const tip = new HoverTipState();
	const profile = getProfileContext();
	const campaigns = $derived(new Map((profile.payload?.campaigns ?? []).map((c) => [c.id, c])));

	interface Spot extends IconTrackItem {
		scenario: string | null;
		letter: string;
	}
	const rows = $derived(
		(fhv?.routes ?? []).map((r, i) => {
			const c = r.campaignId ? campaigns.get(r.campaignId) : undefined;
			return {
				key: r.campaignId ?? `play-${i}`,
				route: r,
				campaign: c
					? { id: c.id, campaignCode: c.campaignCode, title: c.title, difficulty: r.difficulty }
					: null,
				spots: FHV_ROUTE_SLOTS.map((slot, s): Spot => ({
					scenario: r.slots[s],
					letter: slot.endsWith('_night')
						? m.campaign_fhv_route_night({ day: slot.charAt(4) })
						: m.campaign_fhv_route_day({ day: slot.charAt(4) }),
					tooltip: `${fhvSlotName(slot)} · ${r.slots[s] ? scenarioName('fhv', r.slots[s]!) : m.campaign_fhv_route_none()}`,
					dim: !r.slots[s],
					tint: 'text-primary-800 dark:text-primary-100'
				}))
			};
		})
	);
	const columns = [
		{ label: m.campaign_ranked_col_campaign() },
		{ label: m.campaign_fhv_route_col() }
	];
</script>

{#if rows.length}
	<CappedList items={rows} limit={5} modalTitle={m.widget_fhv_routing()} modalWidth="lg">
		{#snippet list(shown)}
			<WidgetTable {columns} rows={shown} key={(r) => r.key}>
				{#snippet row(r)}
					<td class={widgetTableCell}>
						<PlayedIn campaign={r.campaign} date={r.route.date} named {tip} />
					</td>
					<td class="{widgetTableCell} {FULL_ROW}">
						<Highscore
							campaignId={r.route.campaignId}
							label={m.shared_simulate_physical_log()}
							class="inline-block"
						>
							<IconTrack items={r.spots} cellWidth="1.2em" gap="0.45em" wrap={false}>
								{#snippet icon(it)}
									{#if it.scenario && scenarioIconSet(it.scenario)}
										<ScenarioSetIcon scenarioId={it.scenario} />
									{:else}
										<span class="text-primary-400">—</span>
									{/if}
								{/snippet}
								{#snippet sub(it)}
									<span class="font-semibold" style="font-size:0.42em">{it.letter}</span>
								{/snippet}
							</IconTrack>
						</Highscore>
					</td>
				{/snippet}
			</WidgetTable>
		{/snippet}
	</CappedList>
	<HoverTip {tip} />
{:else}
	<WidgetEmpty>{m.campaign_fhv_route_empty()}</WidgetEmpty>
{/if}
