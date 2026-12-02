<!-- @component The decks behind a count, newest first: each deck's name and investigator, and where it was played; then how many more the profile doesn't show. Opened by DecksButton. -->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import * as m from '$lib/paraglide/messages.js';
	import { classTone } from './class-tone';
	import type { DecksModalState } from './decks-modal.svelte';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import PlayedIn from './PlayedIn.svelte';
	import WidgetNote from './WidgetNote.svelte';

	let { modal }: { modal: DecksModalState } = $props();

	const ctx = getProfileContext();
	const decks = $derived(modal.content?.decks ?? null);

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
							<p class="leading-snug font-semibold break-words text-black dark:text-white">
								{d.name || '—'}
							</p>
							<p class="text-xs">
								<a
									href="{ctx.base}/investigators/{investigatorSlug(d.investigator)}"
									onclick={close}
									class="{classTone(d.cls).text} font-semibold hover:underline"
								>
									{investigatorName(d.investigator)}
								</a>
								{#if d.parallel}
									<span class="text-primary-500"
										>· {m.investigators_deck_parallel({ side: d.parallel })}</span
									>
								{/if}
								{#if decks.figure}
									<span class="text-primary-500">· {decks.figure(d)}</span>
								{/if}
								{#if decks.campaigns && !d.campaign}
									<span class="text-primary-500">· {m.shared_deck_no_campaign()}</span>
								{/if}
							</p>
						</td>
						<td class="block whitespace-nowrap sm:table-cell sm:py-2 sm:align-middle">
							<PlayedIn
								investigator={d.investigator}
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
