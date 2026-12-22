<script lang="ts">
	import {
		Button,
		ButtonGroup,
		type CardItem,
		FaIconType,
		FlexibleCardDisplay,
		MarginFull,
		PageLead,
		SectionSeparator,
		Tabs
	} from '@5argon/arkham-life-ui';
	import { type Card, card as cardUtils } from '@5argon/arkham-kohaku';

	import { afterNavigate, snapshot } from '$app/navigation';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import { getAllCards } from '$lib/card-data';
	import MlaInvestigatorSelect from '$lib/design/components/mla/MlaInvestigatorSelect.svelte';
	import PlayerCardAside from '$lib/design/pages/player/PlayerCardAside.svelte';
	import { mlaPick } from '$lib/mla';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale } from '$lib/paraglide/runtime.js';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const cardByCode = new Map(getAllCards().map((card) => [card.code, card]));
	const cardOf = (code: string): Card | undefined => cardByCode.get(code);

	const investigators = $derived(
		data.investigators.flatMap((investigator) => {
			const card = cardOf(investigator.code);
			return card ? [{ ...investigator, card }] : [];
		})
	);
	type Investigator = (typeof investigators)[number];

	const poolQuantity = $derived(new Map(data.pool.map((entry) => [entry.code, entry.quantity])));

	/**
	 * Cards a deck may pick from the pool: no investigators, signatures or weaknesses.
	 */
	const pickable = $derived(
		data.pool.flatMap(({ code }) => {
			const card = cardOf(code);
			return card && cardUtils.deckbuildingPlayerCardsFilter(card) ? [card] : [];
		})
	);

	/**
	 * Who the select screen shows, changed on the click so its animations start at once.
	 */
	let players = $state<string[]>([]);
	/**
	 * Who the cards under the select screen are for. It follows `players` once the click's frame has
	 * painted and the clicking pauses, so rebuilding the card list never holds up the animations.
	 */
	let listed = $state<string[]>([]);
	/**
	 * With two players: 0 for 1P's cards, 1 for 2P's, 2 for the cards both can use.
	 */
	let tab = $state(0);
	let pickCount = 0;

	/**
	 * Whether the page was opened with a refresh, the way back from two players to one. Known before
	 * the snapshot is restored.
	 */
	let refreshed = false;
	afterNavigate(({ type }) => {
		if (type !== 'enter') return;
		const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
		refreshed = entry?.type === 'reload';
	});

	snapshot({
		id: 'mla-investigators',
		capture: () => ({ players: [...players], tab }),
		restore: (value) => {
			players = refreshed ? value.players.slice(0, 1) : value.players;
			listed = players;
			tab = value.tab;
		}
	});

	const picked = $derived(
		listed.flatMap((code) =>
			investigators.filter((investigator) => investigator.card.code === code)
		)
	);
	const duo = $derived(picked.length === 2);

	/**
	 * The investigator whose cards are shown, none for the whole pool or for both players' cards.
	 */
	const shownInvestigator = $derived<Investigator | undefined>(
		duo ? (tab < 2 ? picked[tab] : undefined) : picked[0]
	);

	/**
	 * The pool cards every one of them can use, the whole pool for nobody. A list of cards, each
	 * counted once whatever its quantity in the pool.
	 */
	const usableBy = (group: Investigator[]): CardItem[] =>
		pickable
			.filter((card) =>
				group.every((investigator) =>
					cardUtils.canUseWithMetaExpansion(investigator.card, {}, card)
				)
			)
			.map((card) => ({ card, quantity: 1, id: card.code }));

	const firstCards = $derived(usableBy(picked.slice(0, 1)));
	const secondCards = $derived(duo ? usableBy(picked.slice(1)) : []);
	const overlappingCards = $derived(duo ? usableBy(picked) : []);
	const cardItems = $derived(
		!duo || tab === 0 ? firstCards : tab === 1 ? secondCards : overlappingCards
	);

	/**
	 * None for the overlapping cards, whose tab already counts them.
	 */
	const countText = $derived(
		shownInvestigator
			? m.mla_card_pool_count({ name: shownInvestigator.card.name, count: cardItems.length })
			: duo
				? undefined
				: m.mla_whole_pool({ count: cardItems.length })
	);

	const itemsOf = (codes: string[]): CardItem[] =>
		codes.flatMap((code) => {
			const card = cardOf(code);
			return card ? [{ card, quantity: poolQuantity.get(code) ?? 1, id: code }] : [];
		});

	const signatureItems = $derived(
		itemsOf(shownInvestigator?.card.deckRequirements?.cardCodes ?? [])
	);
	const weaknessItems = $derived(
		itemsOf(shownInvestigator?.weaknesses.map((weakness) => weakness.code) ?? [])
	);
	/**
	 * The weaknesses used only in some stages, said under the list.
	 */
	const weaknessStageText = $derived(
		(shownInvestigator?.weaknesses ?? []).flatMap((weakness) => {
			const card = cardOf(weakness.code);
			if (!card || weakness.stages.length === 0) return [];
			const stages = new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(
				weakness.stages
			);
			return [{ code: weakness.code, text: m.mla_weakness_stages({ name: card.name, stages }) }];
		})
	);

	/**
	 * How long the clicking must pause before the cards follow.
	 */
	const listDelayMs = 150;

	function pick(code: string | null, second: boolean) {
		const next = mlaPick(players, code, second);
		players = next;
		const count = ++pickCount;
		requestAnimationFrame(() =>
			setTimeout(() => {
				if (count !== pickCount) return;
				// Becoming two players shows the cards both can use.
				if (next.length === 2 && listed.length < 2) tab = 2;
				listed = next;
			}, listDelayMs)
		);
	}
</script>

{#snippet magnifiedAside(card: Card)}
	{@const detail = data.cardDetails[card.code]}
	{#if detail}
		<PlayerCardAside {detail} />
	{/if}
{/snippet}

<OpenGraph
	description={m.mla_investigators_description()}
	image="image/resource/limited.webp"
	title={data.title}
/>

<PageLead title={data.title} />

<div class="mb-6 flex justify-center">
	<ButtonGroup>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.mla_official_card_pool_documentation()}
			onClick={data.links.cardPoolSheet}
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.mla_start_deckbuilding()}
			onClick={data.links.arkhamSealed}
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.mla_official_rules()}
			onClick={data.links.rules}
		/>
	</ButtonGroup>
</div>

<MarginFull>
	<MlaInvestigatorSelect onPick={pick} {players} roster={investigators} />

	{#if duo}
		<div class="mt-4">
			<Tabs
				activeTabIndex={tab}
				direction="horizontal"
				onTabChange={(index) => (tab = index)}
				tabs={[
					{ label: m.mla_tab_count({ label: picked[0].card.name, count: firstCards.length }) },
					{ label: m.mla_tab_count({ label: picked[1].card.name, count: secondCards.length }) },
					{
						label: m.mla_tab_count({
							label: m.mla_overlapping_cards(),
							count: overlappingCards.length
						})
					}
				]}
			/>
		</div>
	{/if}

	{#if shownInvestigator}
		<div class="mx-auto mt-4 grid max-w-3xl grid-cols-1 gap-4 md:grid-cols-2">
			<div>
				<div class="text-primary-800 dark:text-primary-200 mb-1 font-bold">
					{m.mla_signature_cards()}
				</div>
				<FlexibleCardDisplay
					cards={signatureItems}
					defaultViewMode="list"
					hideChecklistMode
					hideGroupingSorting
					hideViewMode
					{magnifiedAside}
				/>
			</div>
			<div>
				<div class="text-primary-800 dark:text-primary-200 mb-1 font-bold">
					{m.mla_basic_weakness()}
				</div>
				<FlexibleCardDisplay
					cards={weaknessItems}
					defaultViewMode="list"
					hideChecklistMode
					hideGroupingSorting
					hideViewMode
					{magnifiedAside}
				/>
				{#each weaknessStageText as line (line.code)}
					<p class="text-primary-700 dark:text-primary-300 mt-1 text-sm">{line.text}</p>
				{/each}
			</div>
		</div>
	{/if}

	<SectionSeparator title={m.mla_card_pool()} />
	{#if countText}
		<p class="text-primary-700 dark:text-primary-300 mb-2 text-center text-sm">{countText}</p>
	{/if}
	<FlexibleCardDisplay
		cards={cardItems}
		defaultSettings={{
			grouping: ['default', 'slot'],
			sortingOrder: ['class', 'type', 'level', 'name']
		}}
		defaultViewMode="icons"
		hideChecklistMode
		hideQuantity
		{magnifiedAside}
	/>
</MarginFull>
