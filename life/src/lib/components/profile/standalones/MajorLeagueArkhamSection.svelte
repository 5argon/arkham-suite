<!-- @component A Major League Arkham season's page: its name, then its widget rows. -->
<script lang="ts">
	import { page } from '$app/state';
	import { mlaSeason } from '@5argon/arkham-mla';
	import { mlaSeasonFromSlug } from '$lib/campaign/mla/mla-rounds';
	import { majorLeagueArkhamLayout } from '$lib/campaign/profile/widgets/major-league-arkham';
	import MlaSeasonSquare from '$lib/components/campaign/MlaSeasonSquare.svelte';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { standalonesNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	const ctx = getProfileContext();

	// /standalones/mla/[season]
	const season = $derived(mlaSeasonFromSlug((page.params as { season?: string }).season ?? ''));
	/** Shown in this build and by the profile's settings, and played. */
	const played = $derived(
		season !== null &&
			ctx.payload?.settings.showMajorLeagueArkham === true &&
			ctx.payload.majorLeagueArkham.some((s) => s.season === season)
	);
	const name = $derived(played && season !== null ? (mlaSeason(season)?.en.name ?? null) : null);
	const title = $derived(
		name ? m.standalones_detail_title({ name }) : m.standalones_detail_title_fallback()
	);
</script>

<ProfilePane
	{title}
	needs="standalones"
	unknown={played ? null : m.standalones_detail_unknown()}
	nav={standalonesNav}
>
	{#snippet children(data)}
		{#if played && season !== null}
			<div class="flex items-center gap-3">
				<span class="block size-12 shrink-0 overflow-hidden rounded">
					<MlaSeasonSquare {season} />
				</span>
				<h1 class="text-xl font-bold text-black dark:text-white">{name}</h1>
			</div>
			<ProfileWidgets rows={majorLeagueArkhamLayout(season)} payload={data} />
		{/if}
	{/snippet}
</ProfilePane>
