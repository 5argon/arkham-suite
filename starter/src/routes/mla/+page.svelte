<script lang="ts">
	import { Button, FaIconType, PageLead } from '@5argon/arkham-life-ui';

	import { resolve } from '$app/paths';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import { mlaDate } from '$lib/mla';
	import * as m from '$lib/paraglide/messages.js';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
</script>

<OpenGraph
	description={m.mla_description()}
	image="image/resource/limited.webp"
	title={m.mla_title()}
	url="/mla"
/>

<PageLead description={m.mla_description()} title={m.mla_title()} />

<div class="mb-6 flex justify-center">
	<Button
		icon={FaIconType.ExternalLink}
		label={m.mla_official_site()}
		onClick="https://majorleaguearkham.com/"
	/>
</div>

<div class="mb-6 flex flex-wrap justify-center gap-4">
	{#each data.seasons as season (season.number)}
		<a
			class="season bg-primary-900 hover:bg-primary-800 active:bg-secondary-800 flex flex-col items-center justify-center gap-1 p-4 text-white"
			href={resolve('/mla/[season]', { season: `s${season.number}` })}
		>
			<span class="heading big">S{season.number}</span>
			<span class="heading text-lg">{m.mla_season({ number: season.number })}</span>
			<span class="text-primary-200 text-center text-xs">
				{m.mla_season_dates({ start: mlaDate(season.start), end: mlaDate(season.end) })}
			</span>
		</a>
	{/each}
</div>

<style>
	.season {
		width: 11rem;
		height: 11rem;
	}

	.heading {
		font-family: 'Heading';
	}

	.big {
		font-size: 3.5rem;
		line-height: 1;
	}
</style>
