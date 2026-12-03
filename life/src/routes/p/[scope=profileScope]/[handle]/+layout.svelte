<script lang="ts">
	import { page } from '$app/state';
	import { onMount, type Snippet } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import {
		BorderedContainer,
		Button,
		FaIcon,
		FaIconType,
		HelpParagraph,
		MarginFull
	} from '@5argon/arkham-life-ui';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import NoDatabaseNotice from '$lib/components/NoDatabaseNotice.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { setProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { preloader } from '$lib/preload/preloader.svelte';
	import type { ProfileScope } from '$lib/profile/profile-scope';
	import { usePageToolbar } from '$lib/components/page-toolbar.svelte';

	const { children }: { children: Snippet } = $props();

	// Warm the whole profile subtree so moving between its pages is instant.
	onMount(() => {
		const { scope, handle } = page.params as { scope: ProfileScope; handle: string };
		preloader.warmProfile(handle, `/p/${scope}/${handle}`, scope);
	});

	// `private`: a roster member or play group, built from the database. `loaded`: an opened
	// `.ahlifepro`, read-only.
	const scope = $derived((page.params as { scope: ProfileScope }).scope);
	const handle = $derived((page.params as { handle: string }).handle);
	const isReadOnly = $derived(scope !== 'private');
	const base = $derived(`/p/${scope}/${handle}`);
	/** The list this profile is in. */
	const list = $derived(
		scope === 'loaded'
			? { href: '/p/external', label: m.framework_page_tab_external_profiles() }
			: { href: '/p/view', label: m.framework_page_all_profiles() }
	);

	const payload = $derived(
		!databaseStore.doc
			? null
			: scope === 'loaded'
				? databaseStore.getLoadedProfilePayload(handle)
				: databaseStore.getProfilePayload(handle)
	);
	setProfileContext({
		get payload() {
			return payload;
		},
		get base() {
			return base;
		}
	});

	const tail = $derived(page.url.pathname.slice(base.length).split('/').filter(Boolean));
	const customizeHref = $derived(`${page.url.pathname.replace(/\/$/, '')}/customize`);
	/** Every page but the standalones list, unless pages are held to their default layouts. */
	const isCustomizable = $derived(
		(tail[0] !== 'standalones' || tail.length > 2) && !payload?.settings.alwaysDefaultLayouts
	);

	// Tools act on the page rather than being part of it, so they sit in the title bar and the page
	// looks the same as it does to anyone else.
	usePageToolbar(tools);

	const tool =
		'flex items-center gap-1.5 rounded px-2 py-1 font-medium hover:bg-primary-400/20 dark:hover:bg-primary-800/40';
</script>

{#snippet tools()}
	<a href={list.href} class={tool}>← {list.label}</a>
	<div class="flex items-center gap-2">
		{#if !isReadOnly && databaseStore.profileStatus === 'updating'}
			<span class="text-primary-500 flex items-center gap-1 text-xs">
				<Spinner size="sm" />
				{m.framework_page_updating()}
			</span>
		{/if}
		{#if isReadOnly}
			<span class="text-primary-500 dark:text-primary-400 px-2 text-xs"
				>{m.framework_page_loaded_readonly()}</span
			>
		{:else if isCustomizable}
			<a href={customizeHref} class="{tool} text-secondary-700 dark:text-secondary-300">
				<FaIcon icon={FaIconType.Edit} />
				{m.framework_page_customize_this_page()}
			</a>
		{/if}
	</div>
{/snippet}

<MarginFull>
	<DatabaseGate>
		{#snippet empty()}
			<NoDatabaseNotice message={m.framework_page_no_database_see_profile()} />
		{/snippet}
		{#if scope === 'loaded' && !payload}
			<BorderedContainer>
				<div class="flex flex-col items-center gap-3 p-8 text-center">
					<HelpParagraph>{m.framework_page_loaded_profile_not_found()}</HelpParagraph>
					<Button highlighted label={list.label} onClick={list.href} />
				</div>
			</BorderedContainer>
		{:else}
			{@render children()}
		{/if}
	</DatabaseGate>
</MarginFull>
