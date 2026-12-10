<script lang="ts">
	import { onMount } from 'svelte';
	import { SectionSeparator, ThumbnailCardButton } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly } from '$lib/features';
	import ComingSoon from '$lib/components/ComingSoon.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import DatabaseOverview from '$lib/components/database/DatabaseOverview.svelte';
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
			<ComingSoon when={playerCardsOnly} block>
				<ThumbnailCardButton
					description={m.front_archive_description()}
					imageUrl="/image/thumbnail/home-campaign-archive.webp"
					onClick="/archive"
					title={m.front_archive_title()}
				/>
			</ComingSoon>
			<ThumbnailCardButton
				description={m.decks_page_description()}
				imageUrl="/image/thumbnail/home-decks.webp"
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
				imageUrl="/image/thumbnail/home-compile.webp"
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
		<ThumbnailCardButton
			description={m.front_starter_description()}
			imageUrl="/image/thumbnail/home-arkham-starter.webp"
			onClick="https://arkham-starter.com"
			title={m.front_starter_title()}
		/>
	{/snippet}
</DatabaseGate>
