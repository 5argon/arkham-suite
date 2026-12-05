<!-- @component The moments a campaign gates on a specific investigator, trait or class, lit when triggered, with who triggered them. A triggered one opens the decks that did. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { CardSquare } from '@5argon/arkham-life-ui';
	import { getCampaignLog, type SpecialInteractionMatch } from '@5argon/arkham-campaign-data';
	import { resolveCards } from '$lib/campaign/utils/card-filters';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import { countedDecks, type DeckSource } from '$lib/campaign/decks/deck-views';
	import type {
		CampaignSpecialInteractions,
		SpecialInteractionPlay
	} from '$lib/campaign/outcomes/special-interactions';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import {
		DecksModal,
		DecksModalState,
		HoverTip,
		HoverTipState,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import type { DecksModalContent } from '$lib/components/profile/_primitives/decks-modal.svelte';

	let {
		special,
		source
	}: {
		special: CampaignSpecialInteractions | null;
		/** The decks a triggered moment opens, of the plays that triggered it. */
		source: DeckSource;
	} = $props();

	const modal = new DecksModalState();

	/** A deck of a play that triggered it: for a roster gate, one of the investigators that met it. */
	const triggeredBy =
		(plays: readonly SpecialInteractionPlay[]) =>
		(d: DeckHistoryEntry): boolean =>
			plays.some(
				(p) =>
					p.campaignId === d.campaignId &&
					(!p.investigators || p.investigators.includes(d.investigator))
			);

	const ROLE: Record<string, () => string> = { lead: m.campaign_special_role_lead };

	const cardsFor = (codes: readonly string[]) =>
		resolveCards(codes, { dedupeByName: true, cap: 5 });

	function conditionText(match: SpecialInteractionMatch): string {
		if (match.kind === 'code')
			return cardsFor(match.codes)
				.map((c) => c.name)
				.join(' / ');
		if (match.kind === 'trait')
			return m.campaign_special_trait({ trait: match.traits.join(' / ') });
		return m.campaign_special_class({
			factions: match.factions.map(capitalizeFirst).join(' / '),
			count: match.factions.length
		});
	}

	// The payload holds only each interaction's state; its condition and text come from campaign-data.
	const cells = $derived.by(() => {
		const log = special ? getCampaignLog(special.family) : undefined;
		if (!special || !log) return [];
		const defs = new Map((log.db.specialInteractions ?? []).map((d) => [d.id, d]));
		const en = log.en.specialInteractions ?? {};
		const scenarioNames = log.en.scenarioNames ?? {};
		return special.interactions
			.map((it) => {
				const def = defs.get(it.id);
				if (!def) return null;
				// Untriggered, a code gate shows its eligible investigators greyed; trait and class gates show none.
				const squares = it.triggered
					? cardsFor(it.triggeredBy)
					: def.match.kind === 'code'
						? cardsFor(def.match.codes)
						: [];
				const condition = conditionText(def.match);
				const scenarioName = scenarioNames[def.scenario] ?? def.scenario;
				const took = triggeredBy(it.plays ?? []);
				const count = it.triggered ? source.decks.filter(took).length : 0;
				return {
					id: it.id,
					triggered: it.triggered,
					condition,
					role: def.role ? (ROLE[def.role]?.() ?? def.role) : '',
					why: en[it.id]?.text ?? '',
					scenarioName,
					squares,
					decks: count
						? (): DecksModalContent => ({
								title: `${scenarioName} · ${condition}`,
								summary: m.cards_decks({ count }),
								decks: countedDecks(source, count, took)
							})
						: null
				};
			})
			.filter((c) => c !== null);
	});

	type Cell = (typeof cells)[number];

	const cellClass = (triggered: boolean) =>
		`flex flex-col gap-1.5 rounded border p-2.5 text-left ${
			triggered
				? 'border-secondary-300 dark:border-secondary-700 bg-secondary-50/40 dark:bg-secondary-900/10'
				: 'border-primary-200 dark:border-primary-700'
		}`;

	const tip = new HoverTipState();
	const tipText = (cell: { scenarioName: string; why: string }) =>
		cell.why ? `${cell.scenarioName} — ${cell.why}` : cell.scenarioName;
</script>

{#snippet cell(it: Cell)}
	<span class="flex items-start justify-between gap-2">
		<span
			class="text-sm font-semibold {it.triggered
				? 'text-black dark:text-white'
				: 'text-primary-400'}">{it.condition}</span
		>
		<span
			class="mt-0.5 shrink-0 text-sm {it.triggered
				? 'text-secondary-600 dark:text-secondary-400'
				: 'text-primary-300'}"
			aria-label={it.triggered
				? m.campaign_special_triggered()
				: m.campaign_special_not_triggered()}>{it.triggered ? '✓' : '—'}</span
		>
	</span>
	{#if it.role}
		<span
			class="bg-primary-100 dark:bg-primary-800 text-primary-500 w-fit rounded px-1 py-0.5 text-[0.65rem] font-medium uppercase"
			>{it.role}</span
		>
	{/if}
	{#if it.squares.length}
		<span class="mt-0.5 flex flex-wrap gap-1">
			{#each it.squares as card (card.code)}
				<CardSquare {card} greyedOut={!it.triggered} />
			{/each}
		</span>
	{/if}
{/snippet}

{#if cells.length}
	<div class="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2">
		{#each cells as it (it.id)}
			{@const decks = it.decks}
			{#if decks && modal.available}
				<button
					type="button"
					aria-haspopup="dialog"
					onclick={() => modal.open(decks())}
					onmouseenter={(e) => tip.showText(tipText(it), e)}
					onmouseleave={tip.hide}
					class="{cellClass(
						it.triggered
					)} hover:border-secondary-500 dark:hover:border-secondary-500 cursor-pointer"
				>
					{@render cell(it)}
				</button>
			{:else}
				<div
					role="note"
					onmouseenter={(e) => tip.showText(tipText(it), e)}
					onmouseleave={tip.hide}
					class={cellClass(it.triggered)}
				>
					{@render cell(it)}
				</div>
			{/if}
		{/each}
	</div>
{:else}
	<WidgetEmpty>{m.campaign_special_empty()}</WidgetEmpty>
{/if}

<HoverTip {tip} />
<DecksModal {modal} />
