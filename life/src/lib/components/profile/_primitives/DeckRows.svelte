<!-- @component Decks one per row, in the order given: each deck's name (unless names are stripped) over its investigator's card line, and where it was played. -->
<script lang="ts">
	import { CardLine, ParallelSides } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { hasParallelBack, hasParallelFront } from '$lib/campaign/decks/card-identity';
	import { deckOptionsLabel } from '$lib/campaign/decks/deck-views';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import * as m from '$lib/paraglide/messages.js';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import PlayedIn from './PlayedIn.svelte';
	import TraumaLine from '$lib/components/campaign/TraumaLine.svelte';

	let {
		decks,
		campaigns,
		figure,
		traumaLine = false,
		options = false,
		sameInvestigator = false,
		investigatorLinks = true,
		onpick
	}: {
		decks: DeckHistoryEntry[];
		/** Whether the profile shows campaigns. */
		campaigns: boolean;
		/** What each deck counts for, beside its investigator. */
		figure?: (deck: DeckHistoryEntry) => string;
		/** Whether to show the trauma, death or insanity recorded on each deck. */
		traumaLine?: boolean;
		/** Whether to tell how each deck was built. */
		options?: boolean;
		/** They are all of the page's investigator, so a deck with a name doesn't repeat them. */
		sameInvestigator?: boolean;
		/** Off: the investigator is plain text, not a link to their page (a card's page). */
		investigatorLinks?: boolean;
		/** An investigator's link was clicked. */
		onpick?: () => void;
	} = $props();

	const ctx = getProfileContext();
	/** Some row has a campaign, so a row without one keeps its place for the date to line up. */
	const anyCampaign = $derived(campaigns && decks.some((d) => d.campaign));
	const tip = new HoverTipState();

	/** What else there is to say of a deck, after its investigator. */
	const notes = (d: DeckHistoryEntry): string[] => [
		...(figure ? [figure(d)] : []),
		...(options && d.options ? [deckOptionsLabel(d.options)] : []),
		...(campaigns && !d.campaign ? [m.shared_deck_no_campaign()] : [])
	];
</script>

<!-- A phone stacks where a deck was played under its name. -->
<table class="block w-full border-collapse text-sm sm:table">
	<tbody class="block sm:table-row-group">
		{#each decks as d (d.id)}
			<tr
				class="border-primary-200 dark:border-primary-800 block border-b py-2 last:border-0 sm:table-row sm:py-0"
			>
				<td class="block pb-1.5 sm:table-cell sm:w-full sm:py-2 sm:pr-4 sm:align-middle">
					{#if d.name !== null}
						<p class="mb-0.5 leading-snug font-semibold break-words text-black dark:text-white">
							{d.name || '—'}
						</p>
					{/if}
					<div class="text-primary-500 flex flex-wrap items-center gap-x-1.5 text-xs">
						{#if d.name === null || !sameInvestigator}
							<svelte:element
								this={investigatorLinks ? 'a' : 'span'}
								href={investigatorLinks
									? `${ctx.base}/investigators/${investigatorSlug(d.investigator)}`
									: undefined}
								onclick={investigatorLinks ? onpick : undefined}
								role={investigatorLinks ? undefined : 'none'}
								class="min-w-0 text-sm {investigatorLinks ? 'hover:opacity-70' : ''}"
							>
								{#if cardByCode(d.investigator)}
									<CardLine
										card={cardByCode(d.investigator)!}
										hideQuantity
										hideCardTypeIcon
										hideIcons
										noReserveCardTypeIcon
									/>
								{:else}
									{d.investigator}
								{/if}
							</svelte:element>
						{/if}
						<ParallelSides
							front={hasParallelFront(d.parallel)}
							back={hasParallelBack(d.parallel)}
						/>
						{#if traumaLine && d.trauma}
							<TraumaLine trauma={d.trauma} />
						{/if}
						{#if notes(d).length}
							<span>{notes(d).join(' · ')}</span>
						{/if}
					</div>
				</td>
				<td class="block whitespace-nowrap sm:table-cell sm:py-2 sm:align-middle">
					<PlayedIn
						campaign={campaigns && d.campaign ? { ...d.campaign, id: d.campaignId } : null}
						reserve={anyCampaign}
						date={d.date}
						member={d.member}
						{tip}
					/>
				</td>
			</tr>
		{/each}
	</tbody>
</table>
<HoverTip {tip} />
