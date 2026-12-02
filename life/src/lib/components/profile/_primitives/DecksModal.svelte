<!-- @component The decks behind a count, newest first: each deck's name (unless names are stripped) over its investigator's card line, and where it was played; then how many more the profile doesn't show. Opened by DecksButton. -->
<script lang="ts">
	import { CardLine, Modal, ParallelSides } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import * as m from '$lib/paraglide/messages.js';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import type { DecksModalState } from './decks-modal.svelte';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import PlayedIn from './PlayedIn.svelte';
	import WidgetNote from './WidgetNote.svelte';

	let { modal }: { modal: DecksModalState } = $props();

	const ctx = getProfileContext();
	const decks = $derived(modal.content?.decks ?? null);

	/** What else there is to say of a deck, after its investigator. */
	const notes = (d: DeckHistoryEntry): string[] => [
		...(decks?.figure ? [decks.figure(d)] : []),
		...(decks?.campaigns && !d.campaign ? [m.shared_deck_no_campaign()] : [])
	];

	const tip = new HoverTipState();
	function close() {
		tip.hide();
		modal.close();
	}
</script>

{#if modal.content && decks}
	<Modal isOpen onClose={close} maxWidth="lg" title={modal.content.title}>
		<p class="text-primary-600 dark:text-primary-300 mb-1 text-sm">
			{modal.content.summary}
		</p>
		<!-- A phone stacks where a deck was played under its name. -->
		<table class="block w-full border-collapse text-sm sm:table">
			<tbody class="block sm:table-row-group">
				{#each decks.listed as d (d.id)}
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
								<a
									href="{ctx.base}/investigators/{investigatorSlug(d.investigator)}"
									onclick={close}
									class="min-w-0 text-sm hover:opacity-70"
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
								</a>
								<ParallelSides
									front={d.parallel === 'front' || d.parallel === 'both'}
									back={d.parallel === 'back' || d.parallel === 'both'}
								/>
								{#if notes(d).length}
									<span>{notes(d).join(' · ')}</span>
								{/if}
							</div>
						</td>
						<td class="block whitespace-nowrap sm:table-cell sm:py-2 sm:align-middle">
							<PlayedIn
								campaign={decks.campaigns ? d.campaign : null}
								date={d.date}
								member={d.member}
								{tip}
							/>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
		{#if decks.hidden > 0}
			<WidgetNote>{m.cards_decks_hidden({ count: decks.hidden })}</WidgetNote>
		{/if}
	</Modal>
	<HoverTip {tip} />
{/if}
