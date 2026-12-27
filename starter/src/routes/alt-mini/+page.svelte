<script lang="ts">
	import { snapshot } from '$app/navigation';
	import { SvelteSet } from 'svelte/reactivity';
	import {
		Button,
		ButtonGroup,
		Checkbox,
		Dropdown,
		FaIconType,
		MarginFull,
		MarginText,
		PageLead,
		SectionSeparator,
		TextInput,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import InexorableFateNote from '$lib/components/InexorableFateNote.svelte';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import OpeningPictures from '$lib/components/OpeningPictures.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import catalog from './catalog.json';

	const investigators = [
		{ value: '', label: m.alt_mini_all() },
		...catalog.map(({ slug, investigator }) => ({ value: slug, label: investigator }))
	];
	const total = catalog.reduce((count, group) => count + group.cards.length, 0);

	let selected = $state('');
	let search = $state('');
	let grouped = $state(true);
	const flipped = new SvelteSet<string>();
	// Cards flipped at least once. Only these load their back, which stays after flipping back.
	const backLoaded = new SvelteSet<string>();

	function flip(image: string) {
		backLoaded.add(image);
		if (!flipped.delete(image)) flipped.add(image);
	}

	snapshot({
		id: 'alt-mini-filters',
		capture: () => ({ selected, search, grouped, flipped: [...flipped] }),
		restore: (value) => {
			selected = value.selected;
			search = value.search;
			grouped = value.grouped;
			flipped.clear();
			for (const image of value.flipped ?? []) {
				flipped.add(image);
				backLoaded.add(image);
			}
		}
	});

	function clearFilters() {
		selected = '';
		search = '';
	}

	const terms = $derived(search.trim().toLowerCase().split(/\s+/));
	const results = $derived(
		catalog
			.filter(({ slug }) => !selected || slug === selected)
			.map(({ investigator, slug, cards }) => ({
				investigator,
				slug,
				cards: cards.filter(({ filename, variant }) => {
					const text = `${investigator} ${variant} ${filename}`.toLowerCase();
					return terms.every((term) => text.includes(term));
				})
			}))
			.filter(({ cards }) => cards.length > 0)
	);
	const visible = $derived(results.reduce((count, group) => count + group.cards.length, 0));
</script>

<OpenGraph
	description={m.resource_alt_mini_description()}
	image="image/resource/alt-mini.webp"
	title={m.resource_alt_mini_title()}
	url="/alt-mini"
/>

<MarginFull>
	<PageLead title={m.resource_alt_mini_title()} />
</MarginFull>

<MarginText>
	<OpeningPictures
		alt={m.resource_alt_mini_title()}
		pictures={[{ src: '/image/resource/alt-mini.webp', width: 1180, height: 500 }]}
	/>

	<TextParagraph>
		{m.alt_mini_intro()}
	</TextParagraph>
	<TextParagraph>
		{m.alt_mini_preview({ front: '-A.png', reverse: '-B.png' })}
	</TextParagraph>
	<InexorableFateNote />
	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.alt_mini_download()}
			onClick="https://drive.google.com/drive/folders/1V2m7K3bX-zOPCSWr_45xzX65ZGHgfkuI?usp=share_link"
		/>
	</ButtonGroup>

	<SectionSeparator title={m.alt_mini_printing()} />
	<TextParagraph>{m.alt_mini_print_size()}</TextParagraph>
</MarginText>

<MarginFull>
	<SectionSeparator title={m.alt_mini_catalog()} />
	<div class="grid gap-x-4 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
		<div>
			<label
				for="alt-mini-investigator"
				class="text-primary-900 dark:text-primary-100 mt-2 flex min-h-4 items-center text-xs"
			>
				{m.alt_mini_investigator()}
			</label>
			<Dropdown
				bind:value={selected}
				name="alt-mini-investigator"
				hideLabel
				label={m.alt_mini_investigator()}
				options={investigators}
			/>
		</div>
		<TextInput
			bind:value={search}
			label={m.alt_mini_search()}
			placeholder={m.alt_mini_search_placeholder()}
		/>
	</div>
	<div class="my-3 flex flex-wrap items-center gap-3">
		<Checkbox bind:checked={grouped} label={m.alt_mini_group()} />
		<Button label={m.alt_mini_clear()} onClick={clearFilters} disabled={!selected && !search} />
		<span class="text-secondary-900 dark:text-secondary-100" role="status">
			{m.alt_mini_count({ visible, total })}
		</span>
	</div>

	{#if !visible}
		<TextParagraph>{m.alt_mini_empty()}</TextParagraph>
	{:else if grouped}
		{#each results as group (group.slug)}
			<SectionSeparator inner title={group.investigator} />
			{@render grid([group])}
		{/each}
	{:else}
		{@render grid(results)}
	{/if}
</MarginFull>

{#snippet grid(groups: typeof catalog)}
	<div class="my-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,9rem),1fr))] gap-3">
		{#each groups as group (group.slug)}
			{#each group.cards as card (card.image)}
				{@const name = card.filename.replace(/-A\.png$/, '')}
				<button
					type="button"
					class="flex min-w-0 cursor-pointer flex-col justify-end gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:focus-visible:outline-primary-300"
					aria-pressed={flipped.has(card.image)}
					onclick={() => flip(card.image)}
				>
					<span
						class="text-secondary-900 dark:text-secondary-100 text-center text-xs [overflow-wrap:anywhere]"
					>
						{name}
					</span>
					<span class="card" class:flipped={flipped.has(card.image)}>
						<span class="face front">
							<img alt="" src={card.image} width={card.width} height={card.height} loading="lazy" />
						</span>
						<span class="face back">
							{#if backLoaded.has(card.image)}
								<img alt="" src={card.backImage} width={card.width} height={card.height} />
							{/if}
						</span>
					</span>
				</button>
			{/each}
		{/each}
	</div>
{/snippet}

<style>
	.card {
		position: relative;
		width: 100%;
		aspect-ratio: 41 / 63;
		perspective: 60rem;
	}

	.face {
		position: absolute;
		inset: 0;
		overflow: hidden;
		/* A 3 mm radius on the finished 41 × 63 mm card. */
		border-radius: calc(300% / 41) / calc(300% / 63);
		backface-visibility: hidden;
	}

	.face img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		/* Center the artwork and crop the print bleed on both axes. */
		transform: scale(calc(69.596 / 63));
	}

	.back {
		transform: rotateY(-180deg);
	}

	.flipped .front {
		transform: rotateY(180deg);
	}

	.flipped .back {
		transform: rotateY(0);
	}

	@media (prefers-reduced-motion: no-preference) {
		.face {
			transition: transform 350ms ease-in-out;
		}
	}
</style>
