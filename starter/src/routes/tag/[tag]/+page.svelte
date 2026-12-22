<script lang="ts">
	import { Button, cardTagIcons, FaIconType, SectionSeparator } from '@5argon/arkham-life-ui';
	import { compoundTagsContaining } from '@5argon/arkham-tags';
	import { page } from '$app/state';
	import * as m from '$lib/paraglide/messages.js';
	import { getAllCards } from '$lib/card-data';
	import { arrowSideways, refineHere } from '$lib/navigation/go-sideways';
	import {
		argsLabel,
		cardsWhere,
		formatArgValue,
		hrefOf,
		parseWhere,
		withParams
	} from '$lib/tag-explorer';
	import { sheetNeighbors } from '$lib/tag-study';
	import { cardsWith } from '$lib/tag-cards';
	import { searchHref } from '$lib/tag-conditions';
	import PlaceHeading from '../PlaceHeading.svelte';
	import TagAbout from '../TagAbout.svelte';
	import TagCardResults from '../TagCardResults.svelte';
	import TagChip from '../TagChip.svelte';
	import TagErrorReport from '../TagErrorReport.svelte';
	import TagParameters from '../TagParameters.svelte';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const allCards = getAllCards();
	const type = $derived(data.type);
	const neighbors = $derived(sheetNeighbors(type));
	/** Narrows the cards to those whose tag arguments match, from a card's tag or a compound member. */
	const where = $derived(parseWhere(page.url.searchParams.get('where')));
	/** Leaves out the cards whose tag arguments match, from a compound member. */
	const unless = $derived(parseWhere(page.url.searchParams.get('unless')));
	const tagCards = $derived(cardsWith(type));
	const shownCards = $derived(where || unless ? cardsWhere(type, where, unless) : tagCards);
	/** The `unless` arguments as `key ≠ value`. */
	const unlessLabel = $derived(
		Object.entries(unless ?? {})
			.map(([k, v]) => `${k} ≠ ${formatArgValue(v)}`)
			.join(' · ')
	);
	const relatedCompounds = $derived(compoundTagsContaining(type));
</script>

<!-- ←/→ go to the tag before or after this one on the cheat sheet. -->
<svelte:window
	onkeydown={(e) =>
		arrowSideways(
			e,
			neighbors.prev && hrefOf(neighbors.prev),
			neighbors.next && hrefOf(neighbors.next)
		)}
/>

<PlaceHeading icon={cardTagIcons.base} kind={m.tag_explorer_base_tag()} name={type} />
<TagAbout id={type} texts={data.texts} />

<TagParameters texts={data.texts} {type} {unless} {where} />

<div class="mb-3">
	<Button
		icon={FaIconType.Search}
		label={m.tag_explorer_search_with_tag()}
		onClick={searchHref(type, where, unless)}
	/>
</div>

{#if where || unless}
	<div
		class="border-secondary-400 bg-secondary-50 dark:border-secondary-500 dark:bg-secondary-950 mb-4 flex flex-wrap items-center gap-3 rounded border px-3 py-2 text-sm"
	>
		<span class="text-primary-800 dark:text-primary-200">
			{m.tag_explorer_filtered_to()}
			<strong>{[where ? argsLabel(where) : '', unlessLabel].filter(Boolean).join(' · ')}</strong>
		</span>
		<Button
			label={m.tag_explorer_show_all({ name: type, count: tagCards.length })}
			onClick={() => refineHere(withParams(page.url, { where: null, unless: null }))}
		/>
	</div>
{/if}

{#if relatedCompounds.length > 0}
	<SectionSeparator title={m.tag_explorer_compound_with({ name: type })} inner />
	<div class="mt-2 mb-4 flex flex-wrap gap-2">
		{#each relatedCompounds as c (c.type)}
			<TagChip name={c.type} />
		{/each}
	</div>
{/if}

<SectionSeparator title={`${m.tag_explorer_cards()} (${shownCards.length})`} />
<TagCardResults cards={shownCards} />
{#key type}
	<TagErrorReport tagType={type} tagDisplayName={type} {allCards} members={tagCards} kind="base" />
{/key}
