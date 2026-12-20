<script lang="ts">
	import {
		Button,
		CardTagChip,
		FaIconType,
		MarginFull,
		PageLead,
		SectionSeparator
	} from '@5argon/arkham-life-ui';
	import { compoundTagsContaining } from '@5argon/arkham-tags';
	import { page } from '$app/state';
	import * as m from '$lib/paraglide/messages.js';
	import { getAllCards } from '$lib/card-data';
	import {
		argsLabel,
		compoundHref,
		formatArgValue,
		parseWhere,
		tagHref,
		tagMatchesWhere,
		tagRepo,
		toCardItems
	} from '$lib/tag-browser';
	import { cardTagValue, tagSearchHref } from '$lib/tag-search';
	import { detailsOf } from '$lib/tag-study';
	import TagAbout from '../../TagAbout.svelte';
	import TagCardResults from '../../TagCardResults.svelte';
	import TagErrorReport from '../../TagErrorReport.svelte';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const allCards = getAllCards();
	const type = $derived(data.type);
	/** Narrows the cards to those whose tag arguments match, from a card's tag or a compound member. */
	const where = $derived(parseWhere(page.url.searchParams.get('where')));
	/** Leaves out the cards whose tag arguments match, from a compound member. */
	const unless = $derived(parseWhere(page.url.searchParams.get('unless')));
	/** Every card carrying the tag, before the `where` and `unless` filters. */
	const tagCards = $derived(tagRepo.cardsByTagType(type));
	const shownCards = $derived(
		toCardItems(
			where || unless
				? tagCards.filter((c) =>
						c.tags.some(
							(t) =>
								t.type === type &&
								(!where || tagMatchesWhere(t, where)) &&
								!(unless && tagMatchesWhere(t, unless))
						)
					)
				: tagCards
		)
	);
	/** The `unless` arguments as `key ≠ value`. */
	const unlessLabel = $derived(
		Object.entries(unless ?? {})
			.map(([k, v]) => `${k} ≠ ${formatArgValue(v)}`)
			.join(' · ')
	);
	const details = $derived(detailsOf(type));
	const relatedCompounds = $derived(compoundTagsContaining(type));
</script>

<svelte:head>
	<title>{m.tool_tag_browser_page_title()} | {type}</title>
</svelte:head>

<PageLead title={type} />

<MarginFull>
	<TagAbout id={type} texts={data.texts} />

	{#if details.length > 0}
		<SectionSeparator title={m.tool_tag_browser_details()} inner />
		<ul class="text-primary-900 dark:text-primary-100 mt-1 mb-4 text-sm">
			{#each details as detail (detail.name)}
				<li><code class="font-semibold">{detail.name}</code>: {detail.holds}</li>
			{/each}
		</ul>
	{/if}

	<div class="mb-3">
		<Button
			icon={FaIconType.Search}
			label={m.tool_tag_browser_search_with_tag()}
			onClick={tagSearchHref(`ct == ${JSON.stringify(cardTagValue(type, where, unless))}`)}
		/>
	</div>

	{#if where || unless}
		<div
			class="border-secondary-400 bg-secondary-50 dark:border-secondary-500 dark:bg-secondary-950 mb-4 flex flex-wrap items-center gap-3 rounded border px-3 py-2 text-sm"
		>
			<span class="text-primary-800 dark:text-primary-200">
				{m.tool_tag_browser_filtered_to()}
				<strong>{[where ? argsLabel(where) : '', unlessLabel].filter(Boolean).join(' · ')}</strong>
			</span>
			<Button
				label={m.tool_tag_browser_show_all({ name: type, count: tagCards.length })}
				onClick={tagHref(type)}
			/>
		</div>
	{/if}

	{#if relatedCompounds.length > 0}
		<SectionSeparator title={m.tool_tag_browser_in_compound()} inner />
		<div class="mt-2 mb-4 flex flex-wrap gap-2">
			{#each relatedCompounds as c (c.type)}
				<CardTagChip
					label={c.type}
					count={tagRepo.compoundTagCount(c.type)}
					highlighted
					icon={FaIconType.Tags}
					onClick={compoundHref(c.type)}
				/>
			{/each}
		</div>
	{/if}

	<SectionSeparator title={`${m.tool_tag_browser_cards()} (${shownCards.length})`} />
	<TagCardResults items={shownCards} />
	{#key type}
		<TagErrorReport tagType={type} tagDisplayName={type} {allCards} members={tagCards} kind="Tag" />
	{/key}
</MarginFull>
