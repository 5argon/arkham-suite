<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import {
		Button,
		BorderedContainer,
		FaIconType,
		SectionSeparator,
		ThumbnailCardButton
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import DatabaseOverview from '$lib/components/database/DatabaseOverview.svelte';
	import OpenDatabaseFile from '$lib/components/database/OpenDatabaseFile.svelte';
	import { preloader } from '$lib/preload/preloader.svelte';

	onMount(() => preloader.warmSection('home'));
</script>

<svelte:head>
	<title>{m.common_home_page_title()}</title>
</svelte:head>

<DatabaseGate>
	{#snippet children(doc)}
		<div class="mb-6"><DatabaseOverview {doc} /></div>
		<!-- In the order the site is used: record plays, set up who and how, see the profiles. -->
		<SectionSeparator title={m.front_group_record()} />
		<div class="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
			<ThumbnailCardButton
				description={m.front_archive_description()}
				imageUrl="/image/thumbnail/home-campaign-archive.webp"
				onClick="/archive"
				title={m.front_archive_title()}
			/>
			<ThumbnailCardButton
				description={m.decks_page_description()}
				imageUrl="/image/thumbnail/home-campaign-archive.webp"
				onClick="/decks"
				title={m.decks_page_title()}
			/>
		</div>
		<SectionSeparator title={m.front_group_setup()} />
		<div class="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
			<ThumbnailCardButton
				description={m.players_description()}
				imageUrl="/image/thumbnail/home-players.webp"
				onClick="/players"
				title={m.players_title()}
			/>
			<ThumbnailCardButton
				description={m.settings_description()}
				imageUrl="/image/thumbnail/home-settings.webp"
				onClick="/settings"
				title={m.settings_title()}
			/>
		</div>
		<SectionSeparator title={m.front_group_profiles()} />
		<div class="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
			<ThumbnailCardButton
				description={m.profiles_view_description()}
				imageUrl="/image/thumbnail/home-profiles.webp"
				onClick="/p"
				title={m.profiles_view_title()}
			/>
			<ThumbnailCardButton
				description={m.profiles_compile_description()}
				imageUrl="/image/thumbnail/home-profiles.webp"
				onClick="/p/compile"
				title={m.profiles_compile_title()}
			/>
		</div>
		<SectionSeparator title={m.front_group_more()} />
		<div class="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
			<ThumbnailCardButton
				description={m.database_description()}
				imageUrl="/image/thumbnail/home-database.webp"
				onClick="/database"
				title={m.database_title()}
			/>
			<ThumbnailCardButton
				description={m.guides_description()}
				imageUrl="/image/thumbnail/home-guides.webp"
				onClick="/guides"
				title={m.guides_title()}
			/>
		</div>
	{/snippet}

	{#snippet empty()}
		<p class="text-primary-700 dark:text-primary-300 mx-auto mb-6 max-w-2xl text-center">
			{m.front_empty_intro()}
		</p>
		<div class="grid gap-4 lg:grid-cols-3">
			<BorderedContainer>
				<div class="flex h-full flex-col items-center gap-3 p-6 text-center">
					<h2 class="text-primary-900 dark:text-primary-100 text-lg font-semibold">
						{m.front_start_fresh_title()}
					</h2>
					<p class="text-primary-500 dark:text-primary-400 text-sm">
						{m.front_start_fresh_description()}
					</p>
					<Button
						highlighted
						label={m.front_create_database()}
						icon={FaIconType.Add}
						onClick="/new"
					/>
				</div>
			</BorderedContainer>

			<BorderedContainer>
				<div class="flex h-full flex-col items-center gap-3 p-6 text-center">
					<h2 class="text-primary-900 dark:text-primary-100 text-lg font-semibold">
						{m.front_open_title()}
					</h2>
					<OpenDatabaseFile onOpened={() => goto('/archive')} />
				</div>
			</BorderedContainer>

			<BorderedContainer>
				<div class="flex h-full flex-col items-center gap-3 p-6 text-center">
					<h2 class="text-primary-900 dark:text-primary-100 text-lg font-semibold">
						{m.front_view_someone_title()}
					</h2>
					<p class="text-primary-500 dark:text-primary-400 text-sm">
						{m.front_view_someone_description()}
					</p>
					<Button
						label={m.front_view_someone_button()}
						icon={FaIconType.Import}
						onClick="/p/view"
					/>
				</div>
			</BorderedContainer>
		</div>
	{/snippet}
</DatabaseGate>
