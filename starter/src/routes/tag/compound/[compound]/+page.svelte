<script lang="ts">
	import {
		Button,
		cardTagIcons,
		FaIcon,
		FaIconType,
		SectionSeparator
	} from '@5argon/arkham-life-ui';
	import { compoundTags } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { getAllCards } from '$lib/card-data';
	import { arrowSideways } from '$lib/navigation/go-sideways';
	import { cardsWhere, hrefOf, memberArgPairs, memberCards, tagHref } from '$lib/tag-explorer';
	import { sheetNeighbors } from '$lib/tag-study';
	import { cardsWith, tagRepo } from '$lib/tag-cards';
	import { searchHref } from '$lib/tag-conditions';
	import PlaceHeading from '../../PlaceHeading.svelte';
	import TagAbout from '../../TagAbout.svelte';
	import TagCardResults from '../../TagCardResults.svelte';
	import TagChip from '../../TagChip.svelte';
	import TagErrorReport from '../../TagErrorReport.svelte';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const allCards = getAllCards();
	const type = $derived(data.type);
	const neighbors = $derived(sheetNeighbors(type));
	const compoundCards = $derived(cardsWith(type));
	const members = $derived(tagRepo.compoundTagMemberUsages(type));
	/** What a card needs beside its members: one of `onlyWith`, and none of `notWith`. */
	const whole = $derived(compoundTags.find((compound) => compound.type === type));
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

<PlaceHeading icon={cardTagIcons.compound} kind={m.tag_explorer_compound_tag()} name={type} />
<TagAbout id={type} texts={data.texts} />

<div class="mb-3">
	<Button
		icon={FaIconType.Search}
		label={m.tag_explorer_search_with_tag()}
		onClick={searchHref(type)}
	/>
</div>
<SectionSeparator title={m.tag_explorer_members({ name: type })} inner />
<div class="mt-2 mb-4 flex flex-wrap gap-2">
	{#each members as member (member.type + JSON.stringify( [member.where, member.unless, member.onlyWith] ))}
		{@const chip = {
			name: member.type,
			args: memberArgPairs(member),
			count: cardsWhere(member.type, member.where, member.unless).length,
			onClick: tagHref(member.type, member.where, member.unless)
		}}
		{#if member.onlyWith}
			<!-- Counted only together with another tag: the tags are each a chip, and the pair a search. -->
			<div
				class="border-primary-400 dark:border-primary-600 flex basis-full flex-wrap items-center gap-2 rounded-md border border-dashed px-2 py-1.5"
			>
				<TagChip {...chip} />
				<span class="text-primary-700 dark:text-primary-300 text-sm">
					{member.onlyWith.length === 1
						? m.tag_explorer_bundle_and()
						: m.tag_explorer_bundle_and_one_of()}
				</span>
				{#if member.onlyWith.length <= 6}
					{#each member.onlyWith as other (other)}<TagChip name={other} />{/each}
				{:else}
					<details class="group">
						<summary
							class="text-primary-800 dark:text-primary-200 cursor-pointer text-sm underline decoration-dotted underline-offset-2"
							>{m.tag_explorer_tag_count({ count: member.onlyWith.length })}</summary
						>
						<div class="mt-2 flex flex-wrap gap-2">
							{#each member.onlyWith as other (other)}<TagChip name={other} />{/each}
						</div>
					</details>
				{/if}
				<a
					class="border-secondary-400 dark:border-secondary-600 text-secondary-800 dark:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-900 ml-auto inline-flex items-center gap-1.5 rounded border px-2 py-1 text-sm"
					href={searchHref(member.type, member.where, member.unless, member.onlyWith)}
					title={m.tag_explorer_bundle_search()}
				>
					<FaIcon icon={FaIconType.Search} />
					{m.tag_explorer_card_count({ count: memberCards(member.type, member).length })}
				</a>
			</div>
		{:else}
			<TagChip {...chip} />
		{/if}
	{/each}
</div>
{#if whole?.onlyWith}
	<p class="text-primary-800 dark:text-primary-200 mb-1 text-sm">
		{m.tag_explorer_compound_only_with()}
	</p>
	<div class="mb-4 flex flex-wrap gap-2">
		{#each whole.onlyWith as other (other)}<TagChip name={other} />{/each}
	</div>
{/if}
{#if whole?.notWith}
	<p class="text-primary-800 dark:text-primary-200 mb-1 text-sm">
		{m.tag_explorer_compound_not_with()}
	</p>
	<div class="mb-4 flex flex-wrap gap-2">
		{#each whole.notWith as other (other)}<TagChip name={other} />{/each}
	</div>
{/if}

<SectionSeparator title={`${m.tag_explorer_cards()} (${compoundCards.length})`} />
<TagCardResults cards={compoundCards} />
{#key type}
	<TagErrorReport
		tagType={type}
		tagDisplayName={type}
		{allCards}
		members={compoundCards}
		kind="compound"
	/>
{/key}
