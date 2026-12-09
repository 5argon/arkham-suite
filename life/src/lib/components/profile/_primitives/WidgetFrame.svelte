<!--
@component
A widget's card: a header tab with the title (plus the scenario's icon, optional right-aligned art,
a magnifying glass searching its cards, and an info button opening its `guide` section in a new tab) above
the body. With a `slug` it is the page's anchor of that
name, and its header links to it. A placed widget keeps its frame even when
empty, as a visible blank to fill in.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		asksCardTags,
		BuildQlQuery,
		cardSearchUrl,
		EncounterSetIcon,
		FaIcon,
		FaIconType,
		HoverTooltip
	} from '@5argon/arkham-life-ui';
	import type { CardSearch } from '$lib/components/profile/_framework/widget-renderer';
	import { searchQueryOf } from '$lib/campaign/utils/card-query';
	import { cardTagSearch } from '$lib/features';
	import * as m from '$lib/paraglide/messages.js';
	import { scenarioIconSet } from './ScenarioSetIcon.svelte';
	import { profileCoverageIndicators } from '$lib/components/profile/_framework/profile-awards';
	import { coverageRing, provideCoverageFrame } from './coverage-frame.svelte';

	let {
		title = null,
		slug = null,
		image = null,
		guide = null,
		scenario = null,
		search = null,
		children
	}: {
		/** No title, no tab. */
		title?: string | null;
		/** Its anchor on the page. */
		slug?: string | null;
		/** Static path of the tab art. */
		image?: string | null;
		/** The guide section explaining the widget, `/guides/...#section`. */
		guide?: string | null;
		scenario?: string | null;
		/** Its cards as a search: on arkham-starter.com's tag search when it asks the tags (only with
		 *  `cardTagSearch`), on arkham.build otherwise. */
		search?: CardSearch | null;
		children: Snippet;
	} = $props();

	let imageFailed = $state(false);
	const showImage = $derived(!!image && !imageFailed);

	const iconSet = $derived(scenario ? scenarioIconSet(scenario) : null);

	const searchQuery = $derived(search ? searchQueryOf(search) : null);
	/** The scope on a line of its own, above what the widget is about. */
	const searchPrefix = $derived(search?.scope ? `${search.scope} ${search.query ? '&' : ''}` : '');
	const searchRest = $derived(
		search && searchQuery !== null ? searchQuery.slice(searchPrefix.length).trim() : ''
	);
	const searchUrl = $derived(
		searchQuery === null || (!cardTagSearch && asksCardTags(searchQuery))
			? null
			: cardSearchUrl(searchQuery)
	);
	const searchLabel = $derived(
		searchQuery !== null && asksCardTags(searchQuery)
			? m.framework_widget_tag_search_label()
			: m.framework_widget_search_label()
	);
	let searchLink = $state<HTMLElement | null>(null);
	let searchShown = $state(false);

	/** The widget's own coverage, which its border can show. */
	const coverage = provideCoverageFrame();
	const indicators = profileCoverageIndicators();
	const ring = $derived(coverageRing(coverage.award, indicators().border));
</script>

{#snippet heading()}
	<span
		class="bg-primary-100/90 dark:bg-primary-800/80 relative flex items-center gap-1.5 rounded px-1.5 sm:px-2"
	>
		{#if iconSet}
			<span class="leading-none">
				<EncounterSetIcon encounterSet={iconSet} />
			</span>
		{/if}
		<span>{title}</span>
		{#if slug}
			<span aria-hidden="true" class="invisible opacity-50 group-hover:visible">#</span>
		{/if}
	</span>
{/snippet}

<section
	id={slug}
	data-widget-title={title ?? undefined}
	class="widget-frame border-primary-200 dark:border-primary-700 bg-primary-50/40 dark:bg-primary-900/20 relative scroll-mt-[calc(var(--header-height)+var(--band-height,4rem)+0.75rem)] overflow-hidden rounded-lg border {ring}"
>
	{#if title}
		<div
			class="group border-primary-200 dark:border-primary-700 bg-primary-100 dark:bg-primary-800/70 relative flex items-center overflow-hidden border-b px-2.5 py-1.5 sm:px-4 sm:py-2.5"
		>
			{#if showImage}
				<img
					src={image}
					alt=""
					aria-hidden="true"
					onerror={() => (imageFailed = true)}
					class="widget-frame__tab-img pointer-events-none absolute inset-y-0 right-0 h-full w-2/3 max-w-md object-cover object-right"
				/>
			{/if}
			<h3
				class="text-secondary-900 dark:text-secondary-100 dark:text-shadow-primary-900/50 text-sm leading-tight font-semibold sm:text-lg"
			>
				{#if slug}
					<!-- Its ::after covers the header, under the info button. -->
					<a href="#{slug}" class="after:absolute after:inset-0 after:z-10">
						{@render heading()}
					</a>
				{:else}
					{@render heading()}
				{/if}
			</h3>
			{#if search && searchUrl}
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					bind:this={searchLink}
					href={searchUrl}
					target="_blank"
					rel="noopener"
					aria-label={searchLabel}
					onmouseenter={() => (searchShown = true)}
					onmouseleave={() => (searchShown = false)}
					onfocus={() => (searchShown = true)}
					onblur={() => (searchShown = false)}
					class="bg-primary-100/90 dark:bg-primary-800/80 text-secondary-700 dark:text-secondary-200 hover:text-secondary-900 dark:hover:text-secondary-50 relative z-20 ml-auto shrink-0 rounded-full p-1 leading-none"
				>
					<FaIcon icon={FaIconType.Search} />
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}
			{#if guide}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- a guide section, opened in a new tab -->
				<a
					href={guide}
					target="_blank"
					rel="noopener"
					aria-label={m.framework_widget_note_label()}
					title={m.framework_widget_note_label()}
					class={[
						'bg-primary-100/90 dark:bg-primary-800/80 text-secondary-700 dark:text-secondary-200 hover:text-secondary-900 dark:hover:text-secondary-50 relative z-20 shrink-0 rounded-full p-1 leading-none',
						search ? 'ml-1.5' : 'ml-auto'
					]}
				>
					<FaIcon icon={FaIconType.NoticeInfo} />
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}
		</div>
	{/if}
	<div class="widget-frame__body dark:bg-primary-950/20 bg-primary-50/40 relative p-3 sm:p-4">
		{@render children()}
	</div>
</section>

{#if search}
	<HoverTooltip visible={searchShown} referenceElement={searchLink}>
		<p class="text-primary-700 dark:text-primary-300 pt-2 text-xs">
			{searchLabel}
		</p>
		<BuildQlQuery prefix={searchPrefix} query={searchRest} />
	</HoverTooltip>
{/if}

<style>
	.widget-frame__body:empty {
		min-height: 3rem;
	}

	/* The image's left edge slants: the top-left corner is inset, the bottom-left is flush. */
	.widget-frame__tab-img {
		clip-path: polygon(4% 0, 100% 0, 100% 100%, 0 100%);
	}
</style>
