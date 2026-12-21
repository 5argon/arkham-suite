<!--
@component
Finds cards by their tags. Tags go into groups that a card has all of, any of or none of, and the search
is kept in the address. A list linked from arkham.life asks more than a group can, so its cards are shown
with the tags it asks, to look at only, and counted as arkham.life counts a deck: with the tags of the
cards bonded to a card.
-->
<script lang="ts">
	import { Button, FaIconType, RadioButtons, SectionSeparator } from '@5argon/arkham-life-ui';
	import { page } from '$app/state';
	import { refineHere } from '$lib/navigation/go-sideways';
	import * as m from '$lib/paraglide/messages.js';
	import {
		conditionParams,
		conditionsOf,
		hasTags,
		noConditions,
		queryOf,
		type TagConditions,
		type TagGroup
	} from '$lib/tag-conditions';
	import { withParams } from '$lib/tag-explorer';
	import { askedTags, readCardTag, searchAsLinked, searchCards } from '$lib/tag-search';
	import type { TagTexts } from '$lib/tag-text';
	import SearchGroup from './SearchGroup.svelte';
	import TagCardResults from './TagCardResults.svelte';
	import TagChip from './TagChip.svelte';

	const { texts }: { texts: TagTexts } = $props();

	const linkedQuery = $derived(page.url.searchParams.get('q') ?? '');
	const conditions = $derived(conditionsOf(page.url));

	const found = $derived(
		linkedQuery ? searchAsLinked(linkedQuery) : searchCards(queryOf(conditions))
	);
	// Without any tag it would be every card, too many to show.
	const isAsking = $derived(linkedQuery !== '' || hasTags(conditions));
	const cards = $derived(isAsking && 'cards' in found ? found.cards : []);

	const linkedTags = $derived(
		askedTags(linkedQuery).map((tag) => {
			const alone = searchAsLinked(`ct == ${JSON.stringify(tag.value)}`);
			const count = 'cards' in alone ? alone.cards.length : 0;
			return { ...tag, ...readCardTag(tag.value), count };
		})
	);

	function change(to: TagConditions) {
		refineHere(withParams(page.url, conditionParams(to)));
	}

	function changeGroup(at: number, group: TagGroup | null) {
		const groups = conditions.groups.flatMap((old, i) => (i === at ? (group ?? []) : old));
		change({ ...conditions, groups });
	}

	function addGroup() {
		change({ ...conditions, groups: [...conditions.groups, { wanted: 'any', tags: [] }] });
	}
</script>

{#if linkedQuery}
	<p class="text-primary-900 dark:text-primary-100 mb-2">
		{m.tool_tag_explorer_linked_list()}
	</p>
	<div class="mb-3 flex flex-wrap gap-2">
		{#each linkedTags as { value, without, id, parameters, count } (`${without} ${value}`)}
			<span class="inline-flex items-center gap-1 text-sm">
				{#if without}{m.tool_tag_explorer_without()}{/if}
				<TagChip args={parameters} {count} name={id} />
			</span>
		{/each}
	</div>
	<Button
		icon={FaIconType.Search}
		label={m.tool_tag_explorer_new_search()}
		onClick={() => change(noConditions())}
	/>
{:else}
	{#if conditions.groups.length > 1}
		<div class="mb-3">
			<RadioButtons
				choices={[
					{ value: 'every' as const, label: m.tool_tag_explorer_fits_every() },
					{ value: 'any' as const, label: m.tool_tag_explorer_fits_any() }
				]}
				label={m.tool_tag_explorer_fits()}
				onChange={(fits) => change({ ...conditions, fits })}
				selectedValue={conditions.fits}
			/>
		</div>
	{/if}
	<div class="space-y-3">
		{#each conditions.groups as group, i (i)}
			<SearchGroup
				{group}
				onChange={(to) => changeGroup(i, to)}
				onRemove={conditions.groups.length > 1 ? () => changeGroup(i, null) : undefined}
				{texts}
			/>
		{/each}
	</div>
	<div class="mt-3">
		<Button icon={FaIconType.Plus} label={m.tool_tag_explorer_add_group()} onClick={addGroup} />
	</div>
{/if}

{#if isAsking}
	<div class="mt-6">
		<SectionSeparator title={`${m.tool_tag_explorer_found()} (${cards.length})`} />
		<TagCardResults {cards} />
	</div>
{/if}
