<script lang="ts">
	import {
		Button,
		CardTagChip,
		FaIconType,
		MarginFull,
		PageLead,
		SectionSeparator
	} from '@5argon/arkham-life-ui';
	import { compoundTagDescription, compoundTagName } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { getAllCards } from '$lib/card-data';
	import { memberArgPairs, tagHref, tagRepo, toCardItems } from '$lib/tag-browser';
	import { tagSearchHref } from '$lib/tag-search';
	import TagCardResults from '../../TagCardResults.svelte';
	import TagErrorReport from '../../TagErrorReport.svelte';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const allCards = getAllCards();
	const type = $derived(data.type);
	const compoundCards = $derived(tagRepo.cardsByCompoundTag(type));
	const members = $derived(tagRepo.compoundTagMemberUsages(type));
</script>

<svelte:head>
	<title>{m.tool_tag_browser_page_title()} | {compoundTagName(type)}</title>
</svelte:head>

<PageLead title={compoundTagName(type)} description={compoundTagDescription(type)} />

<MarginFull>
	<div class="mb-3">
		<Button
			icon={FaIconType.Search}
			label={m.tool_tag_browser_search_with_tag()}
			onClick={tagSearchHref(`ct == ${JSON.stringify(type)}`)}
		/>
	</div>
	<SectionSeparator title={m.tool_tag_browser_members()} inner />
	<div class="mt-2 mb-4 flex flex-wrap gap-2">
		{#each members as member (member.type + JSON.stringify([member.where, member.unless]))}
			<CardTagChip
				label={member.label}
				args={memberArgPairs(member)}
				count={member.count}
				icon={FaIconType.Tag}
				onClick={tagHref(member.type, member.where, member.unless)}
			/>
		{/each}
	</div>

	<SectionSeparator title={`${m.tool_tag_browser_cards()} (${compoundCards.length})`} />
	<TagCardResults items={toCardItems(compoundCards)} />
	{#key type}
		<TagErrorReport
			tagType={type}
			tagDisplayName={compoundTagName(type)}
			{allCards}
			members={compoundCards}
			kind="Compound"
		/>
	{/key}
</MarginFull>
