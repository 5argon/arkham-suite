<!--
@component
Where a deck from the import file already is in arkham.life: nowhere yet, in campaigns or
standalones (with whose deck it is there), or recorded without a campaign.
-->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { Chip } from '$lib/components/profile/_primitives';
	import type { ChainStanding } from '$lib/database/arkham-build-import';
	import { campaignName } from '$lib/database/record-names';

	interface Props {
		standing: ChainStanding;
		/** Versions in the file. */
		total: number;
		/** The name of a roster member, or of no player. */
		playerName: (playerCode: string | null) => string;
	}
	let { standing, total, playerName }: Props = $props();
</script>

{#if standing.kind === 'new'}
	<span class="text-primary-500 dark:text-primary-400">{m.decks_arkham_build_new()}</span>
{:else if standing.kind === 'recorded'}
	<ul class="flex flex-col gap-1">
		{#each standing.places as place (place.recordId + (place.ownerCode ?? ''))}
			<li class="flex min-w-0 items-start gap-1.5">
				{#if place.standalone}
					<Chip>{m.decks_arkham_build_in_standalone()}</Chip>
				{:else}
					<CampaignBadge campaignCode={place.campaignCode} size="sm" />
				{/if}
				<span class="min-w-0">
					<span class="text-black dark:text-white"
						>{place.title || campaignName(place.campaignCode)}</span
					>
					{#if place.draft}
						<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
							{m.common_draft_badge()}
						</Chip>
					{/if}
					<span class="block text-xs">
						{place.owner
							? place.owner.isGuest
								? `${place.owner.name} (${m.decks_arkham_build_guest()})`
								: place.owner.name
							: m.decks_arkham_build_unassigned()}
						{#if place.versions !== total}
							· {m.decks_arkham_build_partial({ recorded: place.versions, total })}
						{/if}
					</span>
				</span>
			</li>
		{/each}
	</ul>
{:else}
	<span>
		<span class="block text-black dark:text-white">{playerName(standing.deck.ownerCode)}</span>
		<span class="block text-xs">
			{#if standing.missing > 0}
				{m.decks_arkham_build_detached_missing({ count: standing.missing })}
			{:else if standing.extra > 0}
				{m.decks_arkham_build_detached_extra({ count: standing.extra })}
			{:else}
				{m.decks_arkham_build_detached_same()}
			{/if}
		</span>
	</span>
{/if}
