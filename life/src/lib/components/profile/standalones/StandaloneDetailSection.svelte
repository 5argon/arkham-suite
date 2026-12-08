<!-- @component One scenario's Standalone Mode page: its name and where it comes from, then its widget rows. A Scenario Pack's page ending in `-standalone` counts its Standalone Mode plays alone, without its side-story plays inside campaigns. -->
<script lang="ts">
	import { page } from '$app/state';
	import { defaultStandaloneLayout } from '$lib/campaign/profile/profile-widgets';
	import { splitStandalonePage, standaloneKey } from '$lib/campaign/standalones/define';
	import { standaloneGroup } from '$lib/campaign/standalones/standalone-product';
	import {
		unplayedStandaloneStat,
		type StandaloneArchiveStat
	} from '$lib/campaign/outcomes/standalone-archives';
	import { parseStandaloneKey } from '$lib/campaign/profile/widgets/standalone/layout';
	import StandaloneSquare from '$lib/components/campaign/StandaloneSquare.svelte';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { standalonesNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	const ctx = getProfileContext();

	const isChallenge = (s: StandaloneArchiveStat): boolean =>
		standaloneGroup(s.catalogueCode, s.scenario).startsWith('challenge');

	// /standalones/pack/[scenario][-standalone] or /standalones/campaign/[campaign]/[scenario]
	const params = $derived(page.params as { scenario?: string; campaign?: string });
	const split = $derived(splitStandalonePage(params.scenario ?? ''));
	const modeOnly = $derived(!params.campaign && split.modeOnly);
	const catalogue = $derived(params.campaign ?? 'side');
	const scenario = $derived(params.campaign ? (params.scenario ?? '') : split.key);
	/** A scenario not played yet has its page too, with nothing played. */
	const stat = $derived<StandaloneArchiveStat | null>(
		((modeOnly ? ctx.payload?.standaloneModeOnly : ctx.payload?.standalones) ?? []).find(
			(s) => s.scenario === scenario && s.catalogueCode === catalogue
		) ??
			(parseStandaloneKey(standaloneKey(catalogue, scenario))
				? unplayedStandaloneStat(catalogue, scenario)
				: null)
	);
	/** The page's layout key: the scenario's, with `-standalone` for its Standalone Mode page. */
	const pageKey = $derived(
		stat ? standaloneKey(stat.catalogueCode, params.scenario ?? stat.scenario) : null
	);
	const title = $derived(
		stat
			? modeOnly
				? m.standalones_mode_page_title({ name: stat.name })
				: m.standalones_detail_title({ name: stat.name })
			: m.standalones_detail_title_fallback()
	);
</script>

<ProfilePane
	{title}
	needs={modeOnly ? 'standaloneMode' : 'standalones'}
	unknown={stat ? null : m.standalones_detail_unknown()}
	nav={standalonesNav}
>
	{#snippet children(data)}
		{#if stat && pageKey}
			<div class="flex items-center gap-3">
				<span class="block size-12 shrink-0 overflow-hidden rounded">
					<StandaloneSquare catalogue={stat.catalogueCode} scenario={stat.scenario} compact />
				</span>
				<div>
					<h1 class="text-xl font-bold text-black dark:text-white">{stat.name}</h1>
					<p class="text-primary-500 dark:text-primary-400 text-sm">
						{modeOnly
							? m.standalones_source_mode_only()
							: stat.source !== 'pack'
								? m.standalones_source_campaign()
								: isChallenge(stat)
									? m.standalones_source_challenge()
									: m.standalones_source_pack()}
					</p>
				</div>
			</div>
			<ProfileWidgets
				rows={data.settings.standaloneLayouts?.[pageKey] ??
					defaultStandaloneLayout(pageKey, data.settings.separateStandaloneMode)}
				payload={data}
				standalone={pageKey}
			/>
		{/if}
	{/snippet}
</ProfilePane>
