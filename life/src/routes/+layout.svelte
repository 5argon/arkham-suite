<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Body, Footer, HeaderBar, Main, ToastHost, type Menu } from '@5argon/arkham-life-ui';
	import '../app.css';
	import * as m from '$lib/paraglide/messages.js';
	import { themeStorage } from '$lib/storage';
	import { cardByCode } from '$lib/card-data';
	import DatabaseDialogs from '$lib/components/database/DatabaseDialogs.svelte';
	import DatabaseLoadError from '$lib/components/DatabaseLoadError.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		BOOTSTRAP_ROUTES,
		ensureDatabaseLoaded,
		requestPersistentStorage
	} from '$lib/database/bootstrap';
	import { saveStatus } from '$lib/database/save-status.svelte';
	import { pageToolbar } from '$lib/components/page-toolbar.svelte';
	import { isPublicView } from '$lib/profile/public-view';
	import { preloader } from '$lib/preload/preloader.svelte';

	import type { LayoutProps } from './$types';

	const { children }: LayoutProps = $props();

	let theme = $state<'light' | 'dark'>('light');

	onMount(async () => {
		theme = themeStorage.get();
		await ensureDatabaseLoaded();
		const path = window.location.pathname;
		// Home shows its own empty state; other routes need a database.
		const gated = path !== '/' && !BOOTSTRAP_ROUTES.some((r) => path.startsWith(r));
		if (databaseStore.status === 'empty' && gated) goto('/new');
		else if (databaseStore.hasDatabase) void requestPersistentStorage();
	});

	function handleThemeChange(newTheme: 'light' | 'dark') {
		theme = newTheme;
		themeStorage.set(newTheme);
	}

	const userInfo = $derived.by(() => {
		const owner = databaseStore.doc?.owner;
		const iconCard = owner && cardByCode(owner.iconCardCode);
		return owner && iconCard ? { name: owner.name, iconCard } : undefined;
	});

	let savingFile = $state(false);

	async function saveToFile() {
		savingFile = true;
		try {
			await databaseStore.saveToFile();
		} finally {
			savingFile = false;
		}
	}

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
			onSave: saveToFile,
			help: { href: '/guides' }
		};
	});

	let dialog = $state<'save' | 'load' | null>(null);
	/** Bumped when another database is loaded, so the page starts over with it. */
	let pageSeed = $state(0);

	function handleLoaded() {
		pageSeed++;
		// Creating a database is done with once there is one.
		if (page.route.id === '/new') goto('/');
	}

	/** A visitor's view of a public profile, without the app's tooling. */
	const publicView = $derived(isPublicView({ id: page.route.id, params: page.params }));

	const menus = $derived<Menu[]>([
		{
			label: m.menu_file(),
			items: [
				{
					label: m.menu_file_save(),
					onClick: () => (dialog = 'save'),
					disabled: !databaseStore.hasDatabase
				},
				{
					label: m.menu_file_load(),
					onClick: () => (dialog = 'load'),
					disabled: databaseStore.status === 'error'
				},
				{ label: m.database_title(), onClick: '/database', separated: true }
			]
		},
		{
			label: m.menu_archive(),
			items: [
				{ label: m.menu_archive_campaign(), onClick: '/archive' },
				{ label: m.menu_archive_standalone(), onClick: '/archive/standalone' },
				{ label: m.menu_archive_deck(), onClick: '/decks' }
			]
		},
		{
			label: m.menu_profile(),
			items: [
				{ label: m.menu_profile_view(), onClick: '/p/view' },
				{ label: m.menu_profile_compile(), onClick: '/p/compile' },
				{ label: m.menu_profile_external(), onClick: '/p/external', separated: true }
			]
		},
		{
			label: m.menu_settings(),
			items: [
				{ label: m.players_title(), onClick: '/players' },
				{ label: m.settings_title(), onClick: '/settings' }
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

	const loading = $derived({
		active: preloader.progress.active,
		progress:
			preloader.progress.total > 0 ? preloader.progress.done / preloader.progress.total : undefined
	});
</script>

<Body {theme}>
	<ToastHost>
		<!-- A visitor of a public profile gets the site's name and the theme switch only. -->
		<HeaderBar
			iconUrl="/image/icon/stat/agility.png"
			onThemeChange={handleThemeChange}
			siteName="arkham.life"
			menus={publicView ? undefined : menus}
			sticky
			{theme}
			user={publicView ? undefined : userInfo}
			save={publicView ? undefined : save}
			{loading}
			toolbar={publicView ? undefined : (pageToolbar.snippet ?? undefined)}
		/>

		<Main>
			{#if databaseStore.status === 'error'}
				<DatabaseLoadError />
			{:else}
				{#if databaseStore.lastError}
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
