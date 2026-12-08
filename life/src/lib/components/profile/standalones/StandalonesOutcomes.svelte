<!-- @component Every standalone scenario of the Standalones overview × the tracked difficulties, each cell its resolutions as faces lit when reached there; a played scenario links to its page. -->
<script lang="ts">
	import type { StandaloneTile } from '$lib/campaign/outcomes/standalone-overview';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { trackedTierList } from '$lib/campaign/records/tracking';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import StandaloneBadge from '$lib/components/campaign/StandaloneBadge.svelte';
	import { standalonePaletteStyle } from '$lib/components/campaign/standalone-identity';
	import {
		OutcomeFace,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { standaloneHref } from '$lib/components/profile/_framework/profile-nav';
	import { resolutionFaces } from './standalone-faces';

	let {
		tiles,
		trackedDifficulties,
		modeOnly = false
	}: {
		tiles: StandaloneTile[];
		trackedDifficulties: Difficulty[];
		/** Of Standalone Mode plays alone: a Scenario Pack links to the page of those. */
		modeOnly?: boolean;
	} = $props();

	const profile = getProfileContext();
	/** Every scenario listed has a page, played or not. */
	const href = (t: StandaloneTile): string | undefined =>
		profile
			? standaloneHref(profile.base, { catalogueCode: t.catalogue, scenario: t.scenario }, modeOnly)
			: undefined;

	const tiers = $derived(trackedTierList(trackedDifficulties));

	const reachDetail = (n: number): string =>
		n > 0 ? m.home_cleargrid_reached({ count: n }) : m.home_cleargrid_not_reached();
</script>

{#if tiles.length}
	<WidgetTable
		columns={[
			{ label: m.standalones_outcomes_col_scenario() },
			...tiers.map((t) => ({ label: difficultyLabel(t), align: 'center' as const }))
		]}
		rows={tiles}
		key={(r) => r.key}
	>
		{#snippet row(tile)}
			{@const style = standalonePaletteStyle(tile.catalogue, tile.scenario)}
			{@const nameClass = style
				? 'font-semibold text-(--campaign-text-light) dark:text-(--campaign-text-dark)'
				: 'text-black dark:text-white'}
			<td class={widgetTableCell} {style}>
				<span class="flex items-center gap-2">
					<StandaloneBadge catalogue={tile.catalogue} scenario={tile.scenario} />
					{#if href(tile)}
						<a href={href(tile)} class="{nameClass} hover:underline">{tile.name}</a>
					{:else}
						<span class={nameClass}>{tile.name}</span>
					{/if}
				</span>
			</td>
			{#each tiers as t (t)}
				{@const played = (tile.stat?.plays.byDifficulty[t] ?? 0) > 0}
				<td class={widgetTableCell}>
					<div class="flex flex-wrap justify-center gap-1.5">
						{#if !tile.stat || !played}
							<span class="text-primary-300 dark:text-primary-600">—</span>
						{:else}
							{#each resolutionFaces(tile.stat, true) as f (f.resolution)}
								{@const n = f.tally.byDifficulty[t] ?? 0}
								<OutcomeFace kind={f.kind} reached={n > 0} label="{f.label} — {reachDetail(n)}" />
							{/each}
						{/if}
					</div>
				</td>
			{/each}
		{/snippet}
	</WidgetTable>
{:else}
	<WidgetEmpty>{m.standalones_index_empty()}</WidgetEmpty>
{/if}
