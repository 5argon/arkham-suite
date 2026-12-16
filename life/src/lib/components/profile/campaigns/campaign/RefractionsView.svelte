<!-- @component Every one of the campaign's Refractions, in the campaign's order: its name (a hover reads its text), the scenario it is made for, how many campaigns had it (pressed to list them) and, for a whole-campaign one where tracked, the campaign's outcomes lit once obtained while it was active (a lit one pressed lists those campaigns). One never used is dimmed. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { RefractionUse } from '$lib/campaign/records/ultimatum-boon-usage';
	import { ultimatumBoonLabel } from '$lib/campaign/records/ultimatums-boons';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignEndings } from '$lib/campaign/outcomes/clear-status';
	import { endingsInOrder } from '$lib/campaign/outcomes/ending-numbers';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import {
		HoverTip,
		HoverTipState,
		OutcomeFace,
		ScenarioSetIcon,
		STACKED_ONLY,
		TimesCount,
		WIDE_ONLY,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';

	let {
		uses,
		family,
		endings = null,
		logOnly = false
	}: {
		uses: RefractionUse[];
		family: string;
		/** The campaign's endings, for the ones reached under each Refraction. */
		endings?: CampaignEndings | null;
		logOnly?: boolean;
	} = $props();

	const profile = getProfileContext();
	const outcomes = profileOutcomes();
	const tip = new HoverTipState();
	const ordered = $derived(endingsInOrder(endings, { byKind: outcomes.campaign, logOnly }));
	/** Some used Refraction has its endings tracked (only a whole-campaign one can). */
	const tracksEndings = $derived(
		ordered.length > 0 && uses.some((u) => u.endings && u.tally.total > 0)
	);
	const columns = $derived([
		{ label: m.campaign_refractions_name() },
		{ label: m.campaign_refractions_scenario() },
		{ label: m.campaign_refractions_campaigns(), align: 'right' as const },
		...(tracksEndings
			? [{ label: m.campaign_refractions_outcomes(), hint: m.campaign_refractions_outcomes_hint() }]
			: [])
	]);
	const reachDetail = (n: number): string =>
		n > 0 ? m.campaign_summary_reached_times({ count: n }) : m.campaign_summary_not_reached();
</script>

<WidgetTable {columns} rows={uses} key={(u) => u.id}>
	{#snippet row(use)}
		{@const { name, text } = ultimatumBoonLabel(use.id)}
		{@const used = use.tally.total > 0}
		<td class={[widgetTableCell, !used && 'opacity-40 grayscale']}>
			<span
				class="inline-flex cursor-default items-center gap-2 text-black dark:text-white"
				role="img"
				aria-label={name}
				onmouseenter={(e) => tip.showSections([text], e, true)}
				onmouseleave={tip.hide}
			>
				<FaIcon icon={use.kind === 'boon' ? FaIconType.Boon : FaIconType.Ultimatum} duotone />
				{name}
			</span>
			<span class="{STACKED_ONLY} ml-2"><TimesCount tally={use.tally} label={name} /></span>
		</td>
		<td
			class={[
				widgetTableCell,
				'text-primary-600 dark:text-primary-300',
				!used && 'opacity-40',
				!use.scenario && WIDE_ONLY
			]}
		>
			{#if use.scenario}
				<span class="inline-flex items-center gap-1.5">
					<ScenarioSetIcon scenarioId={use.scenario} />
					{scenarioName(family, use.scenario)}
				</span>
			{/if}
		</td>
		<td class="{widgetTableCell} {WIDE_ONLY} text-right">
			<TimesCount tally={use.tally} label={name} />
		</td>
		{#if tracksEndings}
			{@const reached = used ? use.endings : undefined}
			<td class={[widgetTableCell, !reached && WIDE_ONLY]}>
				{#if reached}
					<span class="flex gap-1.5">
						{#each ordered as e (e.key)}
							{@const t = reached[e.key]}
							{@const text = capitalizeFirst(e.text)}
							{@const ending = { campaignCode: endings?.family ?? family, key: e.key }}
							{#if t?.plays?.length && profile?.countedPlays.available}
								<button
									type="button"
									aria-haspopup="dialog"
									class="cursor-pointer hover:opacity-70"
									onclick={() => profile.countedPlays.open(`${name}: ${text}`, t.plays ?? [])}
								>
									<OutcomeFace
										kind={e.kind}
										reached
										label="{text}: {reachDetail(t.total)}"
										{ending}
									/>
								</button>
							{:else}
								<OutcomeFace
									kind={e.kind}
									reached={(t?.total ?? 0) > 0}
									label="{text}: {reachDetail(t?.total ?? 0)}"
									{ending}
								/>
							{/if}
						{/each}
					</span>
				{/if}
			</td>
		{/if}
	{/snippet}
</WidgetTable>
<HoverTip {tip} markup />
