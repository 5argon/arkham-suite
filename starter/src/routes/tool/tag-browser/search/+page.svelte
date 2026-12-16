<script lang="ts">
	import {
		BuildQlQuery,
		Button,
		CardTagChip,
		FaIconType,
		HelpParagraph,
		MarginFull,
		MarginText,
		SectionSeparator,
		TextInput
	} from '@5argon/arkham-life-ui';
	import type { BuildQlError } from '@5argon/arkham-life-ui/buildql';
	import { goto, snapshot } from '$app/navigation';
	import { page } from '$app/state';
	import * as m from '$lib/paraglide/messages.js';
	import { compoundHref, tagHref, tagRepo, withParams } from '$lib/tag-browser';
	import {
		askedTags,
		readCardTag,
		searchCards,
		withoutTag,
		withTag,
		type AskedTag
	} from '$lib/tag-search';
	import TagBrowserHeader from '../TagBrowserHeader.svelte';
	import TagCardResults from '../TagCardResults.svelte';

	const query = $derived(page.url.searchParams.get('q') ?? '');

	// The query refines this page, so it replaces its history entry.
	function search(value: string) {
		// The other search params keep the grouping and sorting of the cards.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(withParams(page.url, { q: value.trim() ? value : null }), {
			replace: true,
			reset: false
		});
	}

	const found = $derived(searchCards(query));
	// Every card would be too many to show.
	const cards = $derived('cards' in found && query.trim() ? found.cards : []);

	function errorText(error: BuildQlError): string {
		if (error.kind === 'end') return m.tool_tag_browser_query_end();
		if (error.kind === 'unexpected')
			return m.tool_tag_browser_query_unexpected({ text: error.text });
		return m.tool_tag_browser_query_unread({ fields: error.fields.join(', ') });
	}

	const asked = $derived(askedTags(query).map((tag) => ({ tag, ...readCardTag(tag.value) })));
	const askedKey = (tag: AskedTag) => `${tag.without} ${tag.value}`;

	let tagQuery = $state('');
	const suggestions = $derived(
		tagQuery.trim()
			? [
					...tagRepo.searchCompoundTags(tagQuery).map((c) => ({
						type: c.type as string,
						label: c.label,
						count: c.count,
						compound: true
					})),
					...tagRepo.searchTags(tagQuery).map((t) => ({
						type: t.type as string,
						label: t.label,
						count: t.count,
						compound: false
					}))
				].slice(0, 30)
			: []
	);

	snapshot({
		id: 'tag-search-add-tag',
		capture: () => tagQuery,
		restore: (value) => (tagQuery = value)
	});
</script>

<TagBrowserHeader active="search" />

<MarginText>
	<HelpParagraph>
		{m.tool_tag_browser_search_help_intro()} <code>ct</code>
		{m.tool_tag_browser_search_help_after_ct()}
		<code>ct == "c-draw"</code>{m.tool_tag_browser_search_help_after_example()}
		<code>ct == "chaos-bag-add-curse&#123;value:2&#125;"</code
		>{m.tool_tag_browser_search_help_after_braces()} <code>!</code>
		{m.tool_tag_browser_search_help_after_not()} <code>&gt;=</code>
		{m.tool_tag_browser_search_help_between_compare()} <code>&lt;=</code>
		{m.tool_tag_browser_search_help_after_compare()}
	</HelpParagraph>
</MarginText>
<MarginFull>
	<TextInput
		value={query}
		label={m.tool_tag_browser_query_label()}
		placeholder={m.tool_tag_browser_query_placeholder()}
		oninput={search}
		feedback={{ type: 'error', message: 'error' in found ? errorText(found.error) : undefined }}
	/>
	{#if query.trim() && 'cards' in found}
		<div class="mb-4">
			<BuildQlQuery prefix="" {query} />
		</div>
	{/if}

	{#if asked.length > 0}
		<SectionSeparator title={m.tool_tag_browser_asked_tags()} inner />
		<div class="mt-2 mb-4 flex flex-wrap gap-2">
			{#each asked as a (askedKey(a.tag))}
				<span class="inline-flex items-center gap-1">
					<CardTagChip
						label={a.tag.without ? m.tool_tag_browser_without({ name: a.name }) : a.name}
						args={a.details}
						highlighted={a.compound}
						icon={a.compound ? FaIconType.Tags : FaIconType.Tag}
						onClick={a.compound ? compoundHref(a.id) : tagHref(a.id)}
					/>
					<Button
						icon={FaIconType.CloseModal}
						hideLabel
						label={m.tool_tag_browser_remove_tag()}
						onClick={() => search(withoutTag(query, a.tag))}
					/>
				</span>
			{/each}
		</div>
	{/if}

	<div class="mt-2">
		<TextInput
			bind:value={tagQuery}
			label={m.tool_tag_browser_add_tag()}
			placeholder={m.tool_tag_browser_add_tag_placeholder()}
		/>
	</div>
	{#if suggestions.length > 0}
		<div class="mb-4 flex flex-wrap gap-2">
			{#each suggestions as s (s.type)}
				<CardTagChip
					label={s.label}
					count={s.count}
					highlighted={s.compound}
					icon={s.compound ? FaIconType.Tags : FaIconType.Tag}
					onClick={() => search(withTag(query, s.type))}
				/>
			{/each}
		</div>
	{/if}

	<SectionSeparator title={`${m.tool_tag_browser_found()} (${cards.length})`} />
	<TagCardResults items={cards.map((card) => ({ card, quantity: 1 }))} />
</MarginFull>
