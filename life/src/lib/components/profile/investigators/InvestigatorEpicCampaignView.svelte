<!-- @component An investigator's Epic Campaign Mode runs: the highest total experience earned above, then the 3 most recent and the rest in a modal, each with when it finished, the epic campaign's name, the campaigns it was carried through in order (a hover names each, a click opens its log sheet), and its total experience earned, the run's score. A play group's profile shows every player who played each run. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import type {
		EpicCampaignRun,
		EpicCampaignRunStep,
		ProfileCampaign
	} from '$lib/profile/profile-types';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { campaignName } from '$lib/database/record-names';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import {
		CappedList,
		FinishDate,
		HoverTip,
		HoverTipState,
		MemberAvatar,
		StatNumbers,
		WidgetTable,
		widgetTableCell,
		type WidgetTableColumn
	} from '$lib/components/profile/_primitives';

	let {
		runs,
		campaigns,
		group
	}: {
		runs: EpicCampaignRun[];
		/** The profile's campaigns: an epic campaign's name is each of its campaigns' title. */
		campaigns: ProfileCampaign[];
		/** A play group's profile: each run shows every player who played it. */
		group: boolean;
	} = $props();

	const tip = new HoverTipState();
	const dates = profileDates();
	const profile = getProfileContext();
	const highScore = $derived(Math.max(...runs.map((r) => r.experience)));

	/** The epic campaign's name, each of its campaigns' title; null when the profile strips names. */
	const epicName = (run: EpicCampaignRun): string | null =>
		campaigns.find((c) => c.id === run.campaigns[0]?.campaignId)?.title ?? null;
	const named = $derived(runs.some((r) => epicName(r)));

	function openSheet(step: EpicCampaignRunStep) {
		tip.hide();
		const title = campaigns.find((c) => c.id === step.campaignId)?.title ?? null;
		void profile?.logSheet.open(step.campaignId, step.campaignCode, title);
	}

	const columns: WidgetTableColumn[] = $derived([
		...(dates.shown ? [{ label: m.investigators_epic_finished() }] : []),
		...(named ? [{ label: m.investigators_epic_name() }] : []),
		...(group ? [{ label: m.investigators_epic_player() }] : []),
		{ label: m.investigators_epic_campaigns() },
		{ label: m.investigators_epic_experience(), align: 'right' as const }
	]);
</script>

{#snippet badge(step: EpicCampaignRunStep)}
	{@const name = campaignName(step.campaignCode)}
	{@const xp = m.investigators_epic_step_xp({ xp: step.experience })}
	{@const label = `${name}, ${xp}`}
	{#if profile?.logSheet.has(step.campaignId)}
		<button
			type="button"
			class="flex cursor-pointer hover:brightness-125"
			aria-label={label}
			onmouseenter={(e) => tip.show(name, xp, e)}
			onmouseleave={tip.hide}
			onclick={() => openSheet(step)}
		>
			<CampaignBadge campaignCode={step.campaignCode} size="sm" />
		</button>
	{:else}
		<span
			class="flex cursor-default"
			role="img"
			aria-label={label}
			onmouseenter={(e) => tip.show(name, xp, e)}
			onmouseleave={tip.hide}
		>
			<CampaignBadge campaignCode={step.campaignCode} size="sm" />
		</span>
	{/if}
{/snippet}

{#snippet table(rows: EpicCampaignRun[])}
	<WidgetTable {columns} {rows}>
		{#snippet row(run)}
			{#if dates.shown}
				<td class={widgetTableCell}><FinishDate ms={run.finishDate} /></td>
			{/if}
			{#if named}
				<td class="{widgetTableCell} text-black dark:text-white">{epicName(run) ?? ''}</td>
			{/if}
			{#if group}
				<td class={widgetTableCell}>
					<span class="flex flex-wrap gap-1">
						{#each run.members ?? [] as member (member)}
							<MemberAvatar {member} {tip} />
						{/each}
					</span>
				</td>
			{/if}
			<td class={widgetTableCell}>
				<span class="flex flex-wrap items-center gap-1">
					{#each run.campaigns as step, s (step.campaignId)}
						{#if s > 0}<span class="text-primary-400" aria-hidden="true">→</span>{/if}
						{@render badge(step)}
					{/each}
				</span>
			</td>
			<td class="{widgetTableCell} text-right text-base font-semibold text-black dark:text-white">
				{run.experience}
			</td>
		{/snippet}
	</WidgetTable>
{/snippet}

<!-- The page leaves the widget out when the investigator has no runs. -->
<StatNumbers rows={[[{ value: highScore, label: m.investigators_epic_high_score() }]]} />
<div class="mt-4">
	<CappedList
		items={runs}
		limit={3}
		modalTitle={m.widget_investigator_epic_campaign_mode()}
		modalWidth="lg"
		list={table}
	/>
</div>
<HoverTip {tip} />
