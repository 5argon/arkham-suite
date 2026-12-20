<!--
@component
Says before decks join a campaign that some are already detached decks: those are attached instead
of imported again. Mount it when needed.
-->
<script lang="ts">
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import type { FreeDeckMatches } from '$lib/database/deck-identity';
	import type { FreeDeckRecord } from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';
	import FreeDeckLine from '$lib/components/decks/FreeDeckLine.svelte';

	interface Props {
		matches: readonly FreeDeckMatches[];
		confirmLabel: string;
		/** The free decks to remove: every same deck. */
		onConfirm: (replaced: Set<string>) => void;
		onCancel: () => void;
		/** What the decks join: one campaign, one standalone, or the records of an imported file. */
		into: 'campaign' | 'standalone' | 'file';
	}
	let { matches, confirmLabel, onConfirm, onCancel, into }: Props = $props();
	const sameText = $derived(
		into === 'standalone'
			? m.archive_attach_same_standalone()
			: into === 'file'
				? m.archive_attach_same_file()
				: m.archive_attach_same()
	);

	const same = $derived([
		...new Map(
			matches.flatMap((x) => x.same).map((d): [string, FreeDeckRecord] => [d.id, d])
		).values()
	]);
</script>

<ConfirmModal
	isOpen
	title={m.archive_attach_title()}
	{confirmLabel}
	onConfirm={() => onConfirm(new Set(same.map((d) => d.id)))}
	{onCancel}
>
	<section class="flex flex-col gap-2">
		<p>{sameText}</p>
		<ul class="flex flex-col gap-2">
			{#each same as deck (deck.id)}
				<li><FreeDeckLine {deck} /></li>
			{/each}
		</ul>
	</section>
</ConfirmModal>
