<!-- @component A Children of Blood scenario's plays split by its versions: New Horizons' day or night search, the difficulty (each brings its own cards) and the player count (3 or 4 investigators bring more encounter sets, so 1–2 and 3–4), each its own table, only the profile's tracked difficulties and player counts. -->
<script lang="ts">
	import { COB_PLAYER_GROUPS, scenarioVersions } from '$lib/campaign/stats/version-stats';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioVersionTable from '../ScenarioVersionTable.svelte';

	let { ctx }: { ctx: WidgetContext } = $props();

	const profile = getProfileContext();
	const settings = $derived(profile.payload?.settings);
	const scenario = $derived(ctx.scenario ?? '');
	const stats = $derived(scenarioVersions(ctx.scenarios, scenario).stats);
	const played = (keep: (v: string) => boolean) =>
		stats.some((s) => keep(s.value) && s.plays.total > 0);

	const SEARCH = ['day', 'night'];
	const isSearch = (v: string) => SEARCH.includes(v);
	const isDifficulty = (v: string) =>
		(settings?.trackedDifficulties as readonly string[] | undefined)?.includes(v) ?? false;
	/** A 1–2 or 3–4 row, when the profile plays at either of its counts. */
	const isPlayers = (v: string) =>
		!!COB_PLAYER_GROUPS.find((g) => g.id === v)?.counts.some((n) =>
			(settings?.playerCounts ?? []).includes(n)
		);

	/** Succeeded and Failed only where the scenario's resolutions are a win or a loss. */
	const hasOutcome = $derived.by(() => {
		const stat = ctx.scenarios?.scenarios.find((s) => s.scenario === scenario);
		return !!(stat?.succeed || stat?.failed);
	});
</script>

{#if !ctx.logOnly && played(isSearch)}
	<ScenarioVersionTable
		{ctx}
		include={isSearch}
		fromLog={false}
		versionLabel={m.campaign_cob_col_search()}
		label={(v) => (v === 'day' ? m.campaign_cob_search_day() : m.campaign_cob_search_night())}
		showSucceedFailed={hasOutcome}
		showPlays={!hasOutcome}
		showXp
	/>
{/if}
{#if played(isDifficulty)}
	<ScenarioVersionTable
		{ctx}
		include={isDifficulty}
		fromLog
		versionLabel={m.campaign_cob_col_difficulty()}
		label={(v) => difficultyLabel(v as Difficulty)}
		showSucceedFailed={hasOutcome}
		showPlays={!hasOutcome}
		showXp
	/>
{/if}
{#if played(isPlayers)}
	<ScenarioVersionTable
		{ctx}
		include={isPlayers}
		fromLog
		versionLabel={m.campaign_cob_col_players()}
		label={(v) => m.campaign_cob_players({ range: v.slice(1).replace('-', '–') })}
		showSucceedFailed={hasOutcome}
		showPlays={!hasOutcome}
		showXp
	/>
{/if}
