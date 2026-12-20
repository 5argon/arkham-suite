<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		Body,
		Footer,
		getToastContext,
		HeaderBar,
		Main,
		ToastHost,
		type Menu
	} from '@5argon/arkham-life-ui';
	import '../app.css';
	import { playerCardsOnly } from '$lib/features';
	import * as m from '$lib/paraglide/messages.js';
	import { themeStorage } from '$lib/storage';
	import { fileAccess } from '$lib/database/database-file.svelte';
	import DatabaseDialogs from '$lib/components/database/DatabaseDialogs.svelte';
	import DatabaseLoadError from '$lib/components/DatabaseLoadError.svelte';
	import NoDatabaseWelcome from '$lib/components/database/NoDatabaseWelcome.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import ToastBridge from '$lib/components/ToastBridge.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { ensureDatabaseLoaded, requestPersistentStorage } from '$lib/database/bootstrap';
	import { saveStatus } from '$lib/database/save-status.svelte';
	import { pageToolbar } from '$lib/components/page-toolbar.svelte';
	import { isPublicView } from '$lib/profile/public-view';
	import { preloader } from '$lib/preload/preloader.svelte';
	import { parseProfileHandle } from '$lib/profile/profile-handle';
	import { isHostedService, type HostedSource } from '$lib/viewer/hosted-source';
	import { isViewerPath } from '$lib/viewer/viewer-paths';
	import { viewer } from '$lib/viewer/viewer.svelte';
	import { hideCampaignsAt, openProfile, spoilerMode } from '$lib/viewer/spoiler-mode.svelte';

	import type { LayoutProps } from './$types';

	const { children }: LayoutProps = $props();

	let theme = $state<'light' | 'dark'>('light');

	onMount(async () => {
		theme = themeStorage.get();
		// Without a database, a page that needs one shows the welcome in its place (below).
		await ensureDatabaseLoaded();
		if (databaseStore.hasDatabase) void requestPersistentStorage();
	});

	// Profiles open without a connection once any page has: those of a database, or the one being
	// viewed.
	afterNavigate(async () => {
		await ensureDatabaseLoaded();
		if (databaseStore.hasDatabase || isViewerPath(page.url.pathname)) preloader.warmProfiles();
	});

	function handleThemeChange(newTheme: 'light' | 'dark') {
		theme = newTheme;
		themeStorage.set(newTheme);
	}

	let savingFile = $state(false);

	/** Save into the database's file, or with `as` where the user picks; a toast names the file. */
	async function saveToFile(as = false) {
		savingFile = true;
		try {
			const saved = as ? await databaseStore.saveToFileAs() : await databaseStore.saveToFile();
			if (saved) toast?.success(m.database_saved_to({ name: saveStatus.file?.name ?? '' }));
		} finally {
			savingFile = false;
		}
	}

	/** ⌘S / Ctrl+S saves, adding Shift saves as, in place of the browser saving the page. By the
	 *  key's place, so other keyboard layouts work too. */
	function saveShortcut(e: KeyboardEvent) {
		if (e.code !== 'KeyS' || !(e.metaKey || e.ctrlKey) || e.altKey) return;
		if (!databaseStore.hasDatabase) return;
		e.preventDefault();
		if (e.repeat || savingFile) return;
		void saveToFile(e.shiftKey && fileAccess);
	}
	const onMac = browser && /Mac|iPhone|iPad/.test(navigator.userAgent);
	const shortcut = (shift: boolean) =>
		onMac ? `${shift ? '⇧' : ''}⌘S` : `Ctrl+${shift ? 'Shift+' : ''}S`;

	const save = $derived.by(() => {
		const doc = databaseStore.doc;
		if (!doc) return undefined;
		if (savingFile) return { state: 'saving' as const };
		const detail = saveStatus.summary() ?? undefined;
		if (!saveStatus.needsSave(doc)) return { state: 'saved' as const, detail };
		return {
			state: 'unsaved' as const,
			escalated: saveStatus.escalated,
			detail,
			onSave: () => saveToFile()
		};
	});

	/** Toasts, from inside `ToastHost` below (see ToastBridge). */
	let toast = $state<ReturnType<typeof getToastContext>>();

	let dialog = $state<'load' | null>(null);
	/** Bumped when another database is loaded, so the page starts over with it. */
	let pageSeed = $state(0);

	function handleLoaded() {
		pageSeed++;
		// Creating a database is done with once there is one.
		if (page.route.id === '/new') goto('/');
	}

	/** A visitor's view of a public profile, without the app's tooling. */
	const publicView = $derived(isPublicView({ id: page.route.id, params: page.params }));
	/** Pages that work without a database: help and viewing someone's profile, and while the stored
	 *  one can't be opened, Manage Database. Every other page shows why it can't (an error), or the
	 *  welcome when there is none. */
	const needsDatabase = $derived(
		!isViewerPath(page.url.pathname) &&
			![
				'/guides',
				'/about',
				// Loading or deleting in place of a database that can't be opened; with none at all,
				// there is nothing to manage.
				...(databaseStore.status === 'error' ? ['/database'] : [])
			].some((r) => page.url.pathname === r || page.url.pathname.startsWith(`${r}/`))
	);

	/** The hosted profile this page shows, once it has downloaded. */
	const hostedHere = $derived.by(() => {
		const { scope, handle } = page.params as { scope?: string; handle?: string };
		if (!scope || !handle || !isHostedService(scope)) return null;
		const source: HostedSource = { service: scope, id: parseProfileHandle(handle).main };
		const file = viewer.fileOf(scope, source.id);
		return file ? { source, subject: file.subject } : null;
	});

	/** Viewing someone's profile: the one menu a visitor of a public profile gets too. */
	const viewingItems = $derived<Menu['items']>([
		{
			label: publicView ? m.menu_profile_external_other() : m.menu_profile_external(),
			onClick: '/p/view'
		},
		// Removing a bookmark is done on View Shared Profile, where the bookmarks are listed.
		...(hostedHere && databaseStore.hasDatabase && !databaseStore.isBookmarked(hostedHere.source)
			? [
					{
						label: m.menu_profile_bookmark(),
						onClick: () => {
							databaseStore.addBookmark(hostedHere.source, hostedHere.subject);
							toast?.success(m.viewer_bookmark_added({ name: hostedHere.subject.name }));
						}
					}
				]
			: [])
	]);

	/** On a profile page that shows campaigns: hide them on every profile, from its front page. */
	const hideItems = $derived.by<Menu['items']>(() => {
		const open = openProfile.current;
		return open?.campaignsShown
			? [
					{
						label: m.menu_profile_hide_campaigns(),
						onClick: () => hideCampaignsAt(open.base),
						separated: true
					}
				]
			: [];
	});

	/** The stored database can't be opened, or there is none: only what works without one stays in
	 *  the menus. */
	const stuck = $derived(databaseStore.status === 'error' || databaseStore.status === 'empty');

	const menus = $derived<Menu[]>([
		{
			label: m.menu_file(),
			items: [
				{
					label: m.menu_file_save(),
					onClick: () => saveToFile(),
					disabled: !databaseStore.hasDatabase,
					shortcut: shortcut(false)
				},
				// Where the browser can't write a file again, Save already asks where (or downloads).
				...(fileAccess
					? [
							{
								label: m.menu_file_save_as(),
								onClick: () => saveToFile(true),
								disabled: !databaseStore.hasDatabase,
								shortcut: shortcut(true)
							}
						]
					: []),
				{
					label: m.menu_file_load(),
					onClick: () => (dialog = 'load')
				},
				{
					label: m.database_title(),
					onClick: '/database',
					separated: true,
					// With nothing to manage, the welcome opens a database file instead.
					disabled: databaseStore.status === 'empty'
				}
			]
		},
		{
			label: m.menu_archive(),
			items: [
				{
					label: m.menu_archive_campaign(),
					onClick: '/archive',
					disabled: stuck || playerCardsOnly,
					hint: playerCardsOnly ? m.common_coming_soon() : undefined
				},
				{
					label: m.menu_archive_standalone(),
					onClick: '/archive/standalone',
					disabled: stuck || playerCardsOnly,
					hint: playerCardsOnly ? m.common_coming_soon() : undefined
				},
				{
					label: m.menu_archive_photos(),
					onClick: '/archive/photos',
					disabled: stuck || playerCardsOnly,
					hint: playerCardsOnly ? m.common_coming_soon() : undefined
				},
				{ label: m.menu_archive_deck(), onClick: '/decks', disabled: stuck }
			]
		},
		{
			label: m.menu_profile(),
			items: [
				{ label: m.menu_profile_view(), onClick: '/p', disabled: stuck },
				{ label: m.menu_profile_compile(), onClick: '/p/compile', disabled: stuck },
				...viewingItems.map((item, i) => (i ? item : { ...item, separated: true })),
				...hideItems
			]
		},
		{
			label: m.menu_settings(),
			items: [
				{ label: m.players_title(), onClick: '/players', disabled: stuck },
				{ label: m.settings_title(), onClick: '/settings', disabled: stuck }
			]
		},
		{
			label: m.menu_help(),
			items: [
				{ label: m.guides_title(), onClick: '/guides' },
				{ label: m.menu_help_about(), onClick: '/about' }
			]
		}
	]);
</script>

<svelte:window onkeydown={saveShortcut} />

<!-- The profile on the page has campaigns, hidden by the viewer's own mode. -->
{#snippet campaignsHidden()}
	<!-- A phone has room for the button only, which then says what it shows. -->
	<span
		class="text-secondary-700 dark:text-secondary-300 hidden text-xs font-medium whitespace-nowrap sm:inline"
	>
		{m.menu_campaigns_hidden()}
	</span>
	<button
		onclick={() => spoilerMode.showCampaigns()}
		class="bg-secondary-200 text-secondary-900 hover:bg-secondary-300 dark:bg-secondary-900/50 dark:text-secondary-100 dark:hover:bg-secondary-900/70 cursor-pointer rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
	>
		<span class="sm:hidden">{m.framework_show_campaigns()}</span>
		<span class="hidden sm:inline">{m.menu_campaigns_show()}</span>
	</button>
{/snippet}

<Body {theme}>
	<ToastHost>
		<ToastBridge onReady={(t) => (toast = t)} />
		<!-- A visitor of a public profile gets the site's name and the theme switch only. -->
		<HeaderBar
			iconUrl="/image/icon/stat/agility.png"
			onThemeChange={handleThemeChange}
			siteName="arkham.life"
			menus={publicView
				? [{ label: m.menu_profile(), items: [...viewingItems, ...hideItems] }]
				: menus}
			sticky
			{theme}
			save={publicView ? undefined : save}
			status={openProfile.current?.campaignsHidden ? campaignsHidden : undefined}
			toolbar={publicView ? undefined : (pageToolbar.snippet ?? undefined)}
		/>

		<Main>
			{#if databaseStore.status === 'error' && needsDatabase}
				<DatabaseLoadError />
			{:else if databaseStore.status === 'empty' && needsDatabase && page.url.pathname !== '/new'}
				<NoDatabaseWelcome />
			{:else}
				{#if databaseStore.lastError && databaseStore.status !== 'error'}
					<ErrorNotice class="mb-4">
						{m.database_save_error({ error: databaseStore.lastError })}
					</ErrorNotice>
				{/if}
				{#key pageSeed}
					{@render children()}
				{/key}
			{/if}
		</Main>
		<Footer />

		<DatabaseDialogs bind:open={dialog} onLoaded={handleLoaded} />
	</ToastHost>
</Body>
