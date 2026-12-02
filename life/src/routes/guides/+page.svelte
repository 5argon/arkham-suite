<script lang="ts">
	import { BackButton, MarginFull, PageLead, Tabs } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	// Static imports (not the lazy <Doc>) so a tab switches instantly.
	import CampaignQuirks from '$lib/docs/guide/campaign-quirks/en.md';
	import Database from '$lib/docs/guide/database/en.md';
	import Decks from '$lib/docs/guide/decks/en.md';
	import FileTypes from '$lib/docs/guide/file-types/en.md';
	import Players from '$lib/docs/guide/players/en.md';

	const TABS = [
		{ key: 'database', label: m.guides_tab_database(), Body: Database },
		{ key: 'file-types', label: m.guides_tab_file_types(), Body: FileTypes },
		{ key: 'players', label: m.guides_tab_players(), Body: Players },
		{ key: 'decks', label: m.guides_tab_decks(), Body: Decks },
		{ key: 'campaign-quirks', label: m.guides_tab_campaign_quirks(), Body: CampaignQuirks }
	];

	/** The tab named by the URL hash (/guides#file-types), else the first. */
	function initialTab(): number {
		const key = location.hash.replace(/^#/, '');
		return Math.max(
			0,
			TABS.findIndex((t) => t.key === key)
		);
	}

	let active = $state(initialTab());
	const Body = $derived(TABS[active].Body);
</script>

<svelte:head>
	<title>{m.guides_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<PageLead title={m.guides_title()} description={m.guides_description()} />

	<Tabs
		direction="horizontal"
		activeTabIndex={active}
		onTabChange={(i) => (active = i)}
		tabs={TABS.map((t) => ({ label: t.label }))}
	/>

	<div class="mt-4 max-w-2xl">
		<Body />
	</div>
</MarginFull>
