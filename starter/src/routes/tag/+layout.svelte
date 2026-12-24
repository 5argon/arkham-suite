<!--
@component
What every page of the Tag Explorer has: its title, the tabs, and under them where the page is.
-->
<script lang="ts">
	import {
		Breadcrumb,
		Button,
		CardLinkArea,
		FaIconType,
		MarginFull,
		PageLead,
		Tabs
	} from '@5argon/arkham-life-ui';
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/tag-cards';
	import { explorerTabs, tabHref, tabOf, withParams } from '$lib/tag-explorer';
	import { tagCardText } from '$lib/tag-text';
	import TagHoverArea from './TagHoverArea.svelte';
	import TagSystemButton from './TagSystemButton.svelte';

	import type { LayoutProps } from './$types';

	const { children, data }: LayoutProps = $props();

	const labels = {
		tags: m.tag_explorer_tab_tags(),
		cards: m.tag_explorer_tab_cards(),
		search: m.tag_explorer_tab_search()
	};

	const isFront = $derived(page.route.id === '/tag');
	const place = $derived(page.data.place);
	const active = $derived(place?.tab ?? tabOf(page.url));

	/** The front page as it was left, so a tab pressed on another page opens it like that. */
	let front: URL | null = null;
	afterNavigate(() => {
		if (isFront) front = withParams(page.url, {});
	});

	function openTab(index: number) {
		const tab = explorerTabs[index];
		const wanted = { tab: tab === 'tags' ? null : tab };
		if (isFront) {
			goto(withParams(page.url, wanted), {
				replace: true,
				reset: false,
				state: { sideways: true }
			});
			return;
		}
		goto(front ? withParams(front, wanted) : tabHref(tab), { state: { up: true } });
	}
</script>

<OpenGraph
	description={m.tag_explorer_description()}
	image="image/resource/tag-explorer.webp"
	title={m.tag_explorer_title()}
	url="/tag"
/>

<svelte:head>
	<!-- Not public yet: only reached by its URL. -->
	<meta content="noindex" name="robots" />
	<title>{m.tag_explorer_page_title()}{place ? ` | ${page.data.backName}` : ''}</title>
</svelte:head>

<PageLead title={m.tag_explorer_title()} />

<MarginFull>
	<Tabs
		activeTabIndex={explorerTabs.indexOf(active)}
		direction="horizontal"
		onTabChange={openTab}
		tabs={explorerTabs.map((tab) => ({ label: labels[tab] }))}
	/>
	<div class="mt-3 mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<div class="min-w-0">
			{#if place}<Breadcrumb
					current={{ name: page.data.backName!, kind: place.kind }}
					trail={place.trail}
				/>{/if}
		</div>
		<div class="ml-auto flex flex-wrap justify-end gap-2">
			{#if page.route.id !== '/tag/cheat-sheet'}
				<Button
					icon={FaIconType.TagCheatSheet}
					label={m.tag_explorer_cheat_sheet()}
					onClick={resolve('/tag/cheat-sheet')}
				/>
			{/if}
			<TagSystemButton />
		</div>
	</div>
</MarginFull>

<CardLinkArea resolveCard={cardByCode} resolveText={tagCardText}>
	<TagHoverArea texts={data.texts}>
		<MarginFull>{@render children()}</MarginFull>
	</TagHoverArea>
</CardLinkArea>
