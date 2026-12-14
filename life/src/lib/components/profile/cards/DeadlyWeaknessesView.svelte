<!-- @component Doomed and Offer You Cannot Refuse as full scans, each with the campaign decks that drew it at any point of their chain, and insight rows over those decks: how many drew each, and how many it ended as it threatens (Doomed killed, Offer You Cannot Refuse drove insane). Each count opens its decks. -->
<script lang="ts">
	import { BorderedContainer } from '@5argon/arkham-life-ui';
	import type { CardCode } from '@5argon/arkham-kohaku';
	import { countedDecks, type CountSource } from '$lib/campaign/decks/deck-views';
	import type { DeckEnd } from '$lib/campaign/decks/deck-trauma';
	import { canonCardCode, canonInvestigator } from '$lib/campaign/decks/card-identity';
	import type { InsightRow } from '$lib/campaign/utils/card-filters';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import { cardByCode } from '$lib/card-data';
	import {
		CardDeckCount,
		CardScanWall,
		DecksModal,
		DecksModalState
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import InsightTable from './InsightTable.svelte';

	let {
		decks,
		source,
		showTrauma
	}: {
		/** The decks of the Campaign Archive, detached decks left out. */
		decks: DeckHistoryEntry[];
		/** Where a count finds the decks it opens. */
		source: CountSource;
		/** The decks carry how the campaign took them out. */
		showTrauma: boolean;
	} = $props();

	/** Each weakness with the end it threatens. */
	const WEAKNESSES: {
		code: CardCode;
		end: DeckEnd;
		label: (inputs: { name: string }) => string;
	}[] = [
		{
			code: canonCardCode('04040' as CardCode),
			end: 'killed',
			label: m.cards_deadly_weakness_killed_after
		},
		{
			code: canonCardCode('53013' as CardCode),
			end: 'insane',
			label: m.cards_deadly_weakness_insane_after
		}
	];

	const modal = new DecksModalState();

	const drew = (code: CardCode) => (d: DeckHistoryEntry) => !!d.weaknesses?.includes(code);
	// Trauma that reached both health and sanity counts as both killed and driven insane.
	const ended = (code: CardCode, end: DeckEnd) => (d: DeckHistoryEntry) =>
		drew(code)(d) && (d.trauma?.end === end || (end === 'insane' && d.trauma?.bothLimits === true));

	/** The decks that meet `has`, for a count to open. */
	const decksWhere =
		(has: (d: DeckHistoryEntry) => boolean, traumaLine = false) =>
		() => ({
			...countedDecks(source, decks.filter(has).length, (d) => decks.includes(d) && has(d)),
			...(traumaLine ? { traumaLine: true } : {})
		});

	/** An insight row over the decks: how many meet `has`, and up to three of their investigators. */
	const row = (
		label: string,
		has: (d: DeckHistoryEntry) => boolean,
		traumaLine = false
	): InsightRow => {
		const met = decks.filter(has);
		return {
			label,
			count: met.length,
			investigators: [...new Set(met.map((d) => canonInvestigator(d.investigator)))].slice(0, 3),
			total: decks.length,
			decks: decksWhere(has, traumaLine)
		};
	};

	const tiles = $derived(
		WEAKNESSES.flatMap((w) => {
			const card = cardByCode(w.code);
			return card
				? [{ card, count: decks.filter(drew(w.code)).length, decks: decksWhere(drew(w.code)) }]
				: [];
		})
	);

	const rows = $derived(
		WEAKNESSES.flatMap((w) => {
			const name = cardByCode(w.code)?.name ?? w.code;
			return [
				row(m.cards_deadly_weakness_drew({ name }), drew(w.code)),
				...(showTrauma ? [row(w.label({ name }), ended(w.code, w.end), true)] : [])
			];
		})
	);
</script>

<div class="flex flex-col gap-4">
	<BorderedContainer>
		<CardScanWall items={tiles} dimUnused>
			{#snippet badge(t)}
				<span class="mt-1 text-xs">
					{#if t.count}
						<CardDeckCount code={t.card.code} text="{t.count}×" {modal} decksRunning={t.decks} />
					{:else}
						<span class="text-primary-400 font-semibold tabular-nums">{t.count}×</span>
					{/if}
				</span>
			{/snippet}
		</CardScanWall>
	</BorderedContainer>
	<InsightTable {rows} />
</div>
<DecksModal {modal} />
