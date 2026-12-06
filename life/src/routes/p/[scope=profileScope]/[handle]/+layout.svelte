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
	import { countTaboo } from '$lib/campaign/utils/card-forms';
	import { preloader } from '$lib/preload/preloader.svelte';
	import { parseProfileHandle, profileHandle } from '$lib/profile/profile-handle';
	import type { ProfileScope } from '$lib/profile/profile-scope';
	import { usePageToolbar } from '$lib/components/page-toolbar.svelte';

	const { children }: { children: Snippet } = $props();

	// Warm the whole profile subtree so moving between its pages is instant.
	onMount(() => {
		const { scope, handle } = page.params as { scope: ProfileScope; handle: string };
		preloader.warmProfile(parseProfileHandle(handle).main, `/p/${scope}/${handle}`, scope);
	});

	// `private`: a roster member or play group, built from the database. `loaded`: an opened
	// `.ahlifepro`, read-only. Either can show one of its sub-profiles in its place.
	const scope = $derived((page.params as { scope: ProfileScope }).scope);
	const handle = $derived((page.params as { handle: string }).handle);
	const isReadOnly = $derived(scope !== 'private');
	const base = $derived(`/p/${scope}/${handle}`);
	const main = $derived(parseProfileHandle(handle).main);
	const sub = $derived(parseProfileHandle(handle).sub);
	/** The profile's own subject, then its sub-profiles'. */
	const subjects = $derived(
		scope === 'external'
			? databaseStore.loadedProfileSubjects(main)
			: databaseStore.profileSubjects(main)
	);
	const profiles = $derived(
		subjects.map((subject, i) => ({
			subject,
			base: `/p/${scope}/${profileHandle(main, i ? subject.uid : null)}`
		}))
	);
	/** The list this profile is in. */
	const list = $derived(
		scope === 'external'
			? { href: '/p/external', label: m.framework_page_tab_external_profiles() }
			: { href: '/p/view', label: m.framework_page_all_profiles() }
	);

	const payload = $derived.by(() => {
		const built =
			!databaseStore.doc || (sub !== null && !profiles.some((p) => p.base === base))
				? null
				: scope === 'external'
					? databaseStore.getLoadedProfilePayload(main, sub)
					: databaseStore.getProfilePayload(sub ?? main);
		// The card forms follow the shown profile's taboo setting; they are kept apart for each, so a
		// switch between profiles never mixes them.
		countTaboo(built?.settings.taboo === true);
		return built;
	});
	setProfileContext({
		get payload() {
			return payload;
		},
		get base() {
			return base;
		},
		get profiles() {
			return profiles.length > 1 ? profiles : [];
		},
		get host() {
			return sub === null ? null : (profiles[0] ?? null);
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
		{#if !payload && sub !== null && profiles.length}
			<BorderedContainer>
				<div class="flex flex-col items-center gap-3 p-8 text-center">
					<HelpParagraph>{m.framework_page_sub_profile_not_found()}</HelpParagraph>
					<Button
						highlighted
						label={profiles[0].subject.name || m.common_unknown_profile()}
						onClick={profiles[0].base}
					/>
				</div>
			</BorderedContainer>
		{:else if !payload && (scope === 'external' || sub !== null)}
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
