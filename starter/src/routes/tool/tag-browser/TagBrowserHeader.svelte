<!--
@component
The title and the Tags / Cards / Search tabs of the tag browser's front pages.
-->
<script lang="ts">
	import { MarginFull, PageLead, Tabs } from '@5argon/arkham-life-ui';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let { active }: { active: 'tags' | 'cards' | 'search' } = $props();

	const pages = [
		{ id: 'tags', label: m.tool_tag_browser_mode_tags(), href: resolve('/tool/tag-browser') },
		{
			id: 'cards',
			label: m.tool_tag_browser_mode_card(),
			href: resolve('/tool/tag-browser/cards')
		},
		{
			id: 'search',
			label: m.tool_tag_browser_mode_search(),
			href: resolve('/tool/tag-browser/search')
		}
	] as const;

	const tabs = pages.map((p) => ({ label: p.label }));

	function onTabChange(index: number) {
		goto(pages[index].href);
	}
</script>

<OpenGraph
	description="Browse every game-effect tag and compound archetype, and see which cards carry them."
	image="image/resource/card.webp"
	title="Tag Browser"
	url="/tool/tag-browser"
/>

<svelte:head>
	<title>{m.tool_tag_browser_page_title()}</title>
</svelte:head>

<PageLead
	description="Browse every game-effect tag and compound archetype, and see which cards carry them."
	title={m.tool_tag_browser_title()}
/>

<MarginFull>
	<Tabs
		direction="horizontal"
		{tabs}
		activeTabIndex={pages.findIndex((p) => p.id === active)}
		{onTabChange}
	/>
</MarginFull>
