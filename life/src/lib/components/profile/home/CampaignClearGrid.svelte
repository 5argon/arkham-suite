<!-- @component Every tracked campaign × the tracked difficulties, each cell the campaign's endings lit when reached there; a played campaign links to its page. When the profile hides campaign outcomes, the endings are numbered in book order. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { outcomeLabel } from '$lib/campaign/outcomes/outcome-label';
	import { endingNumber } from '$lib/campaign/outcomes/ending-numbers';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import {
		ENDING_KIND_ORDER,
		type CampaignEndings,
		type ClearGridRow,
		type EndingKind
	} from '$lib/campaign/outcomes/clear-status';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { trackedTierList } from '$lib/campaign/records/tracking';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import {
		OutcomeFace,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { slugForFamily } from '$lib/campaign/profile/profile-slugs';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import {
		campaignCodeForFamily,
		campaignPaletteStyle
	} from '$lib/components/campaign/campaign-identity';

	let {
		grid,
		trackedDifficulties,
		endings = [],
		pageFamilies = new Set()
	}: {
		grid: ClearGridRow[];
		trackedDifficulties: Difficulty[];
		endings?: CampaignEndings[];
		/** Families with a campaign page to link to. */
		pageFamilies?: ReadonlySet<string>;
	} = $props();

	const profile = getProfileContext();
	const outcomes = profileOutcomes();

	const tiers = $derived(trackedTierList(trackedDifficulties));
	/** Each campaign's endings, best kind first, or in book order when outcomes are hidden. */
	const endingsByFamily = $derived(
		Object.fromEntries(
			endings.map((e) => {
				const n = (key: string) => endingNumber(e.family, key) ?? Number.MAX_SAFE_INTEGER;
				return [
					e.family,
					[...e.endings].sort((a, b) =>
						outcomes.campaign
							? ENDING_KIND_ORDER.indexOf(a.kind) - ENDING_KIND_ORDER.indexOf(b.kind)
							: n(a.key) - n(b.key)
					)
				];
			})
		)
	);

	const reachDetail = (n: number): string =>
		n > 0 ? m.home_cleargrid_reached({ count: n }) : m.home_cleargrid_not_reached();

	// A campaign without curated endings shows its clear state as one face.
	const stateFace: Record<string, { kind: EndingKind; label: () => string }> = {
		cleared: { kind: 'win', label: () => outcomeLabel('win') },
		special: { kind: 'special', label: () => outcomeLabel('special') },
		attempted: { kind: 'loss', label: () => outcomeLabel('loss') }
	};
</script>

{#if grid.length}
	<WidgetTable
		columns={[
			{ label: m.home_cleargrid_col_campaign() },
			...tiers.map((t) => ({ label: difficultyLabel(t), align: 'center' as const }))
		]}
		rows={grid}
		key={(r) => r.family}
	>
		{#snippet row(row)}
			{@const familyEndings = endingsByFamily[row.family] ?? []}
			{@const code = campaignCodeForFamily(row.family)}
			{@const style = campaignPaletteStyle(code)}
			{@const nameClass = style
				? 'font-semibold text-(--campaign-text-light) dark:text-(--campaign-text-dark)'
				: 'text-black dark:text-white'}
			<td class={widgetTableCell} {style}>
				<span class="flex items-center gap-2">
					<CampaignBadge campaignCode={code} size="sm" />
					{#if profile && pageFamilies.has(row.family)}
						<a
							href="{profile.base}/campaigns/{slugForFamily(row.family)}"
							class="{nameClass} hover:underline"
						>
							{row.name}
						</a>
					{:else}
						<span class={nameClass}>{row.name}</span>
					{/if}
				</span>
			</td>
			{#each tiers as t (t)}
				{@const state = row.byDifficulty[t]}
				<td class={widgetTableCell}>
					<div class="flex flex-wrap justify-center gap-1.5">
						{#if !state}
							<span class="text-primary-300 dark:text-primary-600">—</span>
						{:else if familyEndings.length}
							{#each familyEndings as e (e.key)}
								{@const n = e.tally.byDifficulty[t] ?? 0}
								<OutcomeFace
									kind={e.kind}
									reached={n > 0}
									label="{capitalizeFirst(e.text)}: {reachDetail(n)}"
									ending={{ campaignCode: row.family, key: e.key }}
								/>
							{/each}
						{:else if !outcomes.campaign}
							<span class="text-primary-700 dark:text-primary-200 text-sm"
								>{m.home_cleargrid_played()}</span
							>
						{:else if stateFace[state]}
							<OutcomeFace
								kind={stateFace[state].kind}
								label={stateFace[state].label()}
								size="text-xl"
							/>
						{/if}
					</div>
				</td>
			{/each}
		{/snippet}
	</WidgetTable>
{:else}
	<WidgetEmpty>{m.home_cleargrid_empty()}</WidgetEmpty>
{/if}
