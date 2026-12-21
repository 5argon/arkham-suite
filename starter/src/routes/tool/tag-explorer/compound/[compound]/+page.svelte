<script lang="ts">
	import { Button, cardTagIcons, FaIconType, SectionSeparator } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { getAllCards } from '$lib/card-data';
	import { cardsWhere, memberArgPairs, tagHref } from '$lib/tag-explorer';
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
	const compoundCards = $derived(cardsWith(type));
	const members = $derived(tagRepo.compoundTagMemberUsages(type));
</script>

<PlaceHeading icon={cardTagIcons.compound} kind={m.tool_tag_explorer_compound_tag()} name={type} />
<TagAbout id={type} texts={data.texts} />

<div class="mb-3">
	<Button
		icon={FaIconType.Search}
		label={m.tool_tag_explorer_search_with_tag()}
		onClick={searchHref(type)}
	/>
</div>
<SectionSeparator title={m.tool_tag_explorer_members({ name: type })} inner />
<div class="mt-2 mb-4 flex flex-wrap gap-2">
	{#each members as member (member.type + JSON.stringify( [member.where, member.unless, member.onlyWith] ))}
		<TagChip
			name={member.type}
			args={memberArgPairs(member)}
			count={cardsWhere(member.type, member.where, member.unless).length}
			onClick={tagHref(member.type, member.where, member.unless)}
		/>
	{/each}
</div>

<SectionSeparator title={`${m.tool_tag_explorer_cards()} (${compoundCards.length})`} />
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
