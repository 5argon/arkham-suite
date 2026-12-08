<!--
@component
Asks before decks join a campaign while free decks may record the same plays: the same deck is
always replaced, a same-investigator entry without a decklist only when ticked. Mount it when
needed; it starts with nothing ticked.
-->
<script lang="ts">
	import { Checkbox } from '@5argon/arkham-life-ui';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import type { FreeDeckMatches } from '$lib/database/deck-identity';
	import type { FreeDeckRecord } from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';
	import FreeDeckLine from '$lib/components/decks/FreeDeckLine.svelte';

	interface Props {
		matches: readonly FreeDeckMatches[];
		confirmLabel: string;
		/** The free decks to remove: every same deck and the ticked entries. */
		onConfirm: (replaced: Set<string>) => void;
		onCancel: () => void;
	}
	let { matches, confirmLabel, onConfirm, onCancel }: Props = $props();

	function unique(decks: FreeDeckRecord[]): FreeDeckRecord[] {
		return [...new Map(decks.map((d) => [d.id, d])).values()];
	}
	const same = $derived(unique(matches.flatMap((x) => x.same)));
	const maybe = $derived.by(() => {
		const sameIds = new Set(same.map((d) => d.id));
		return unique(matches.flatMap((x) => x.sameInvestigator)).filter((d) => !sameIds.has(d.id));
	});

	let ticked = $state(new Set<string>());
	function toggle(id: string) {
		const next = new Set(ticked);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		ticked = next;
	}
</script>

<ConfirmModal
	isOpen
	title={m.archive_attach_title()}
	{confirmLabel}
	onConfirm={() => onConfirm(new Set([...same.map((d) => d.id), ...ticked]))}
	{onCancel}
>
	<div class="flex flex-col gap-4">
		{#if same.length}
			<section class="flex flex-col gap-2">
				<p>{m.archive_attach_same()}</p>
				<ul class="flex flex-col gap-2">
					{#each same as deck (deck.id)}
						<li><FreeDeckLine {deck} /></li>
					{/each}
				</ul>
			</section>
		{/if}
		{#if maybe.length}
			<section class="flex flex-col gap-2">
				<p>{m.archive_attach_maybe()}</p>
				<ul class="flex flex-col gap-2">
					{#each maybe as deck (deck.id)}
						<li class="flex items-center gap-2">
							<Checkbox
								label={m.archive_attach_tick()}
								hideLabel
								checked={ticked.has(deck.id)}
								onChange={() => toggle(deck.id)}
							/>
							<div class="min-w-0 flex-1"><FreeDeckLine {deck} /></div>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	</div>
</ConfirmModal>
