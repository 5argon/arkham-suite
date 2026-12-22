<script lang="ts">
	import {
		Button,
		type CardItem,
		CardSquareGrid,
		CardTextBlock,
		FaIconType,
		getCardBackImagePath,
		getCardImagePath,
		SectionSeparator
	} from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import { tagMatchesCompound, type CompoundTagType, type BaseTag } from '@5argon/arkham-tags';
	import { goSideways } from '$lib/navigation/go-sideways';
	import * as m from '$lib/paraglide/messages.js';
	import {
		cardHref,
		cardsWhere,
		packOf,
		tagArgPairs,
		tagParameters,
		tagHref,
		tagLabel
	} from '$lib/tag-explorer';
	import { tagRepo } from '$lib/tag-cards';
	import { tagCardText } from '$lib/tag-text';
	import CardAuditReport from '../../CardAuditReport.svelte';
	import PlaceHeading from '../../PlaceHeading.svelte';
	import TagChip from '../../TagChip.svelte';
	import UpgradeSheet from '../../UpgradeSheet.svelte';

	import type { Attachment } from 'svelte/attachments';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const card = $derived(data.card);
	const tags = $derived<BaseTag[]>(tagRepo.tagsOfCard(card.code) ?? []);
	const upgrades = $derived(tagRepo.cards.find((c) => c.code === card.code)?.upgrades ?? []);
	/** What the printed card has. Each upgrade's tags are on the upgrade sheet. */
	const printedTags = $derived(upgrades.length > 0 ? tags.filter((tag) => !tag.upgrade) : tags);
	// Read from the memberships baked into the JSON, which honored each member's `where` at export.
	const compounds = $derived<CompoundTagType[]>(tagRepo.compoundTagsOfCard(card.code));
	// Hovering a compound chip rings the card's tags that make it belong.
	let hoveredCompound = $state<CompoundTagType | null>(null);

	/** The cards of its pack, in the order that Previous and Next walk. */
	const sequence = $derived<Card[]>(packOf(card)?.cards ?? []);
	const position = $derived(sequence.findIndex((c) => c.code === card.code));
	const prevCard = $derived<Card | null>(position > 0 ? sequence[position - 1] : null);
	const nextCard = $derived<Card | null>(
		position >= 0 && position < sequence.length - 1 ? sequence[position + 1] : null
	);
	const squares = $derived([
		{ name: '', items: sequence.map((c) => ({ card: c, quantity: 1, id: c.code })) }
	]);
	const text = $derived(tagCardText(card.code));
	const backImage = $derived<string | undefined>(getCardBackImagePath(card, 'full'));

	function step(to: Card | null) {
		if (to) goSideways(cardHref(to.code));
	}

	function jump(event: MouseEvent, { card: to }: CardItem) {
		// Opening it in another tab or window is left to the browser.
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		if (to.code !== card.code) step(to);
	}

	/** On a phone only a few rows of squares show, so they scroll to the card this page is about. */
	const showCurrent: Attachment<HTMLElement> = (box) => {
		if (position < 0) return;
		const current = box.querySelector('[aria-current]')?.getBoundingClientRect();
		if (current === undefined) return;
		const frame = box.getBoundingClientRect();
		box.scrollTop += current.top - frame.top - (frame.height - current.height) / 2;
	};

	// ←/→ step through the pack. Ignored while typing in a field (e.g. the error-report box) or
	// with a modifier held, so ⌘← still reaches the browser.
	function onKeydown(e: KeyboardEvent) {
		if (e.metaKey || e.ctrlKey || e.altKey) return;
		const t = e.target as HTMLElement | null;
		if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
		if (e.key === 'ArrowLeft' && prevCard) {
			e.preventDefault();
			step(prevCard);
		} else if (e.key === 'ArrowRight' && nextCard) {
			e.preventDefault();
			step(nextCard);
		}
	}
</script>

<svelte:window onkeydown={onKeydown} />

<div class="max-h-44 overflow-y-auto sm:max-h-none" {@attach showCurrent}>
	<CardSquareGrid
		cardHref={(item) => cardHref(item.card.code)}
		groups={squares}
		isCurrent={(item) => item.card.code === card.code}
		onLinkClick={jump}
	/>
</div>

<div class="mt-3 flex flex-wrap items-center justify-center gap-2">
	<Button
		label={m.tag_explorer_prev()}
		icon={FaIconType.LeftSingle}
		onClick={() => step(prevCard)}
		disabled={!prevCard}
	/>
	{#if position >= 0}
		<span class="text-primary-700 dark:text-primary-300 text-sm tabular-nums">
			{position + 1} / {sequence.length}
		</span>
	{/if}
	<Button
		label={m.tag_explorer_next()}
		icon={FaIconType.RightSingle}
		onClick={() => step(nextCard)}
		disabled={!nextCard}
	/>
</div>

{#snippet tagChip(tag: BaseTag)}
	<TagChip
		name={tag.type}
		args={tagArgPairs(tag).filter(({ key }) => key !== 'upgrade' || upgrades.length === 0)}
		count={cardsWhere(tag.type, tagParameters(tag)).length}
		emphasized={hoveredCompound !== null && tagMatchesCompound(tag, hoveredCompound, tags)}
		onClick={tagHref(tag.type, tagParameters(tag))}
	/>
{/snippet}

<div class="mt-4 grid gap-6 lg:grid-cols-[300px_1fr]">
	<div class="space-y-3">
		<img
			src={getCardImagePath(card.code, 'full')}
			alt={card.name}
			class="w-full rounded-lg shadow-md"
			loading="lazy"
		/>
		{#if backImage}
			<img
				src={backImage}
				alt={m.tag_explorer_card_back_alt({ name: card.name })}
				class="w-full rounded-lg shadow-md"
				loading="lazy"
			/>
		{/if}
	</div>
	<div>
		<PlaceHeading name={card.name} />

		{#if text}
			<div class="mb-4 max-w-prose"><CardTextBlock side={text.front} /></div>
		{/if}

		{#if tags.length === 0}
			<p class="text-primary-500 dark:text-primary-400 mt-3 italic">
				{m.tag_explorer_not_tagged()}
			</p>
		{:else}
			<!-- Above the tags they ring on hover, so the hover card doesn't cover them. -->
			{#if compounds.length > 0}
				<SectionSeparator title={m.tag_explorer_compound_tags()} inner />
				<div class="mt-2 mb-4 flex flex-wrap gap-2">
					{#each compounds as c (c)}
						<TagChip
							name={c}
							onMouseEnter={() => (hoveredCompound = c)}
							onMouseLeave={() => (hoveredCompound = null)}
						/>
					{/each}
				</div>
			{/if}

			{#if upgrades.length > 0}<UpgradeSheet chip={tagChip} {tags} {upgrades} />{/if}
			<SectionSeparator inner title={m.tag_explorer_base_tags()} />
			<div class="mt-2 flex flex-wrap gap-2">
				{#each printedTags as tag (tag.type + JSON.stringify(tag))}{@render tagChip(tag)}{/each}
			</div>
		{/if}

		{#key card.code}
			<CardAuditReport {card} tagLines={tags.map(tagLabel)} compoundLines={compounds} />
		{/key}
	</div>
</div>
