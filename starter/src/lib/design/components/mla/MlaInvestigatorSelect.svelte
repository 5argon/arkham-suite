<!--
@component
A fighting game style select screen: the roster in stepped rows with one column per class, and
each picked investigator sliding in beside it, 1P from the left and 2P from the right. A picked
investigator shows as the left half of their card under its top 18%, and that top 18%, with the
name and skills printed on it, slides in under them as the name strip.
The first square picks no investigator. Ctrl or Cmd + click picks 2P, and from then on there are
two players until the page is refreshed.
-->
<script module lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import type { MlaClass } from '@5argon/arkham-mla';

	export interface MlaRosterEntry {
		card: Card;
		cardClass: MlaClass;
	}
</script>

<script lang="ts">
	import { CardLineHoverTooltip, getCardImagePath, HealthSanity } from '@5argon/arkham-life-ui';
	import { cubicOut } from 'svelte/easing';
	import { fly } from 'svelte/transition';

	import { mlaClassColor } from '$lib/mla';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		roster: MlaRosterEntry[];
		/**
		 * Codes of 1P and 2P, none for no investigator.
		 */
		players: string[];
		/**
		 * `second` when the click was meant for 2P.
		 */
		onPick: (code: string | null, second: boolean) => void;
	}

	const { roster, players, onPick }: Props = $props();

	const classOrder: MlaClass[] = ['guardian', 'seeker', 'rogue', 'mystic', 'survivor'];

	/**
	 * Row by row, one column per class in class order. A class short of investigators leaves a gap.
	 */
	const rows = $derived.by(() => {
		const columns = classOrder
			.map((cardClass) => roster.filter((entry) => entry.cardClass === cardClass))
			.filter((column) => column.length > 0);
		const height = Math.max(0, ...columns.map((column) => column.length));
		return Array.from({ length: height }, (_, row) => columns.map((column) => column[row] ?? null));
	});

	const entryOf = (code: string | undefined) => roster.find((entry) => entry.card.code === code);
	const first = $derived(entryOf(players[0]));
	const second = $derived(entryOf(players[1]));

	const tagOf = (code: string) =>
		code === players[0] ? '1P' : code === players[1] ? '2P' : undefined;

	/**
	 * The square last clicked, `none` for no investigator, flashing a white square out of it.
	 * `count` restarts the flash on every click.
	 */
	let flash = $state<{ slot: string; count: number } | null>(null);

	function press(code: string | null, second: boolean) {
		flash = { slot: code ?? 'none', count: (flash?.count ?? 0) + 1 };
		onPick(code, second);
	}

	/**
	 * The investigator card line over the square under the pointer. The last card stays after it
	 * hides, so it can fade out.
	 */
	let hoverCard = $state<Card | null>(null);
	let hoverAnchor = $state<HTMLElement | null>(null);
	let hoverVisible = $state(false);

	/**
	 * Card pictures asked for on hover, so the portrait and name strip are ready by the click.
	 */
	const warmed: Record<string, true> = {};

	function hoverIn(card: Card, event: Event) {
		hoverCard = card;
		hoverAnchor = event.currentTarget as HTMLElement;
		hoverVisible = true;
		if (!warmed[card.code]) {
			warmed[card.code] = true;
			new Image().src = getCardImagePath(card.code, 'full');
		}
	}

	function hoverOut() {
		hoverVisible = false;
	}
</script>

{#snippet burst(slot: string)}
	{#if flash?.slot === slot}
		{#key flash.count}
			<span class="burst" onanimationend={() => (flash = null)}></span>
		{/key}
	{/if}
{/snippet}

{#snippet portrait(entry: MlaRosterEntry | undefined, side: 1 | -1)}
	<div class="frame" class:right={side === -1}>
		{#key entry?.card.code}
			<div
				class="portrait"
				in:fly={{ x: -160 * side, duration: 300, easing: cubicOut, opacity: 0 }}
			>
				{#if entry}
					<img alt={entry.card.name} src={getCardImagePath(entry.card.code, 'full')} />
					<span class="vitals bg-primary-50 dark:bg-primary-900">
						<HealthSanity health={entry.card.health} sanity={entry.card.sanity} />
					</span>
				{:else}
					<div class="unknown">?</div>
				{/if}
			</div>
		{/key}
	</div>
{/snippet}

{#snippet nameStrip(entry: MlaRosterEntry | undefined, side: 1 | -1)}
	{#key entry?.card.code}
		<div
			class="strip"
			class:text-strip={!entry}
			in:fly={{ x: 160 * side, duration: 300, delay: 80, easing: cubicOut, opacity: 0 }}
		>
			{#if entry}
				<img alt="" src={getCardImagePath(entry.card.code, 'full')} />
			{:else}
				{m.mla_no_investigator()}
			{/if}
		</div>
	{/key}
{/snippet}

<div class="arena">
	<div class="banner">{m.mla_select_investigator()}</div>
	<div
		class="stage"
		class:duo={second !== undefined}
		class:solo={second === undefined}
		style:--rows={rows.length}
	>
		<div class="p1">{@render portrait(first, 1)}</div>
		<div class="n1">{@render nameStrip(first, 1)}</div>
		{#if second}
			<div class="p2">{@render portrait(second, -1)}</div>
			<div class="n2">{@render nameStrip(second, -1)}</div>
		{/if}

		<div class="roster">
			{#each rows as row, rowIndex (rowIndex)}
				<div class="row" style:--step={rowIndex === 0 ? 0 : 1 + rowIndex * 0.5}>
					{#if rowIndex === 0}
						<button
							class="slot"
							class:picked={players.length === 0}
							aria-label={m.mla_no_investigator()}
							aria-pressed={players.length === 0}
							disabled={second !== undefined}
							style:--edge="var(--color-neutral-600)"
							style:--edge-dark="var(--color-neutral-400)"
							style:--edge-accent="var(--color-neutral-500)"
							type="button"
							onclick={() => press(null, false)}
						>
							<span class="layers"><span class="art unknown small">?</span></span>
							{#if players.length === 0}<span class="tag">1P</span>{/if}
							{@render burst('none')}
						</button>
					{/if}
					{#each row as entry, columnIndex (entry?.card.code ?? `gap-${columnIndex}`)}
						{#if entry}
							{@const tag = tagOf(entry.card.code)}
							<button
								class="slot"
								class:picked={tag !== undefined}
								class:second={tag === '2P'}
								aria-label={entry.card.name}
								aria-pressed={tag !== undefined}
								style:--edge={mlaClassColor(entry.cardClass, 600)}
								style:--edge-dark={mlaClassColor(entry.cardClass, 400)}
								style:--edge-accent={mlaClassColor(entry.cardClass, 500)}
								type="button"
								onclick={(event) => press(entry.card.code, event.metaKey || event.ctrlKey)}
								onmouseenter={(event) => hoverIn(entry.card, event)}
								onmouseleave={hoverOut}
								onfocus={(event) => hoverIn(entry.card, event)}
								onblur={hoverOut}
							>
								<span class="layers">
									<span class="art">
										<img alt="" src={getCardImagePath(entry.card.code, 'square')} />
									</span>
								</span>
								{#if tag}<span class="tag">{tag}</span>{/if}
								{@render burst(entry.card.code)}
							</button>
						{:else}
							<span class="slot empty"></span>
						{/if}
					{/each}
				</div>
			{/each}
		</div>
	</div>
	{#if !second}
		<div class="hint">{m.mla_second_player_hint()}</div>
	{/if}
</div>

<CardLineHoverTooltip card={hoverCard} referenceElement={hoverAnchor} visible={hoverVisible} />

<style>
	/* Light and dark take their colors from these. */
	.arena {
		--ink: var(--color-primary-800);
		--ink-soft: var(--color-primary-600);
		--hard-shadow: var(--color-primary-900);
		--banner: var(--color-primary-800);
		--banner-shadow: white;
		--glow: var(--color-primary-50);
		--ground: var(--color-primary-300);
		--stripe: rgb(0 0 0 / 0.04);
		--frame-ground: var(--color-primary-200);
		--slot-ground: var(--color-primary-100);
		--unknown: var(--color-primary-500);
		--empty-edge: rgb(0 0 0 / 0.12);
		--empty-ground: rgb(0 0 0 / 0.05);
		--cursor-1: var(--color-survivor-600);
		--cursor-2: var(--color-guardian-600);
		--square: clamp(2.6rem, 11vw, 4.5rem);
		--gap: 0.3rem;
		container: arena / inline-size;
		position: relative;
		overflow: hidden;
		padding: 1rem 1rem 0.75rem;
		color: var(--ink);
		background:
			repeating-linear-gradient(-45deg, var(--stripe) 0 12px, transparent 12px 24px),
			radial-gradient(circle at 50% 40%, var(--glow), var(--ground) 75%);
	}

	:global(.dark) .arena {
		--ink: white;
		--ink-soft: var(--color-primary-200);
		--hard-shadow: black;
		--banner: var(--color-secondary-300);
		--banner-shadow: black;
		--glow: var(--color-primary-700);
		--ground: var(--color-primary-950);
		--stripe: rgb(255 255 255 / 0.04);
		--frame-ground: var(--color-primary-950);
		--slot-ground: black;
		--unknown: var(--color-primary-300);
		--empty-edge: rgb(255 255 255 / 0.1);
		--empty-ground: rgb(0 0 0 / 0.3);
		--cursor-1: var(--color-survivor-400);
		--cursor-2: var(--color-guardian-400);
	}

	.banner {
		margin-bottom: 1rem;
		font-family: 'Heading';
		font-size: clamp(1.2rem, 4vw, 2rem);
		font-style: italic;
		letter-spacing: 0.08em;
		text-align: center;
		text-transform: uppercase;
		color: var(--banner);
		text-shadow: 0.15rem 0.15rem 0 var(--banner-shadow);
	}

	/*
	 * Narrow: portraits on top, each name strip under them across the whole width, then the roster.
	 * `--fighter` is the width of a portrait, half the width of its card. A name strip sits over the
	 * bottom of its own portrait, `--overlap` up from the row under it.
	 */
	.stage {
		--fighter: clamp(9rem, 30vw, 15rem);
		--row-gap: 0.75rem;
		--frame-height: calc(var(--fighter) * 82 / 70);
		--strip-height: calc(var(--fighter) * 36 / 140);
		--overlap: calc(var(--strip-height) + 0.6rem + var(--row-gap));
		/* Beside a portrait, the roster ends above the name strip running on under it. */
		--square-beside: calc(
			(var(--frame-height) - var(--strip-height) - 0.6rem - 1rem - (var(--rows) - 1) * var(--gap)) /
				var(--rows)
		);
		display: grid;
		grid-template-columns: auto;
		align-items: start;
		justify-content: center;
		justify-items: center;
		gap: var(--row-gap) 1rem;
	}

	.stage.duo {
		--fighter: clamp(8rem, 40vw, 12rem);
		grid-template-columns: auto auto;
	}

	.p1 {
		grid-row: 1;
		grid-column: 1;
	}

	.p2 {
		grid-row: 1;
		grid-column: 2;
	}

	.n1 {
		grid-row: 2;
		grid-column: 1 / -1;
	}

	.n2 {
		grid-row: 3;
		grid-column: 1 / -1;
	}

	.roster {
		grid-row: 4;
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		margin-top: 0.75rem;
	}

	.solo .roster {
		grid-row: 3;
	}

	.solo .n1 {
		z-index: 1;
		margin-top: calc(-1 * var(--overlap));
	}

	/* Two narrow portraits side by side: their strips stay under them, off both portraits. */
	.duo .n1,
	.duo .n2 {
		z-index: 1;
	}

	/* Wide, one player: the roster beside the portrait, the name strip running on under it. */
	@container arena (min-width: 600px) {
		.solo {
			--square: min(4.5rem, var(--square-beside));
			grid-template-columns: auto auto;
			column-gap: 1.5rem;
		}

		.solo .roster {
			grid-row: 1;
			grid-column: 2;
			margin-top: 0;
		}

		/* Poking a little out of the portrait's outer edge. */
		.solo .n1 {
			justify-self: start;
			margin-left: -0.75rem;
		}
	}

	/* Wide, two players: the roster in the middle, each name strip running under it from its side. */
	@container arena (min-width: 900px) {
		.stage.duo {
			--square: min(3.75rem, var(--square-beside));
			grid-template-columns: auto auto auto;
		}

		.duo .p2 {
			grid-column: 3;
		}

		.duo .roster {
			grid-row: 1;
			grid-column: 2;
			margin-top: 0;
		}

		.duo .n1 {
			grid-row: 2;
			grid-column: 1 / 3;
			justify-self: start;
			margin-top: calc(-1 * var(--overlap));
			margin-left: -0.75rem;
		}

		.duo .n2 {
			grid-row: 2;
			grid-column: 2 / 4;
			justify-self: end;
			margin-top: calc(-1 * var(--overlap));
			margin-right: -0.75rem;
		}
	}

	.frame {
		position: relative;
		width: var(--fighter);
		/* The left half of a card under its top 18%. */
		aspect-ratio: 70 / 82;
		overflow: hidden;
		border: 3px solid white;
		box-shadow: 0.4rem 0.4rem 0 var(--hard-shadow);
		background: var(--frame-ground);
	}

	.frame.right {
		box-shadow: -0.4rem 0.4rem 0 var(--hard-shadow);
	}

	.portrait {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}

	/* The card at twice the portrait's width, so the portrait shows its left half. */
	.portrait img {
		position: absolute;
		bottom: 0;
		left: 0;
		width: 200%;
		max-width: none;
		height: auto;
	}

	.vitals {
		position: absolute;
		top: 0.3rem;
		right: 0.3rem;
		padding: 0.25rem 0.4rem;
		border-radius: 0.25rem;
		box-shadow: 0.15rem 0.15rem 0 var(--hard-shadow);
	}

	.right .vitals {
		right: auto;
		left: 0.3rem;
	}

	/* The top 18% of a card across its whole width. */
	.strip {
		position: relative;
		width: calc(2 * var(--fighter));
		aspect-ratio: 140 / 18;
		overflow: hidden;
		border: 2px solid white;
		box-shadow: 0.3rem 0.3rem 0 var(--hard-shadow);
	}

	.strip img {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		max-width: none;
		height: auto;
	}

	.strip.text-strip {
		display: flex;
		width: var(--fighter);
		height: var(--strip-height);
		aspect-ratio: auto;
		align-items: center;
		padding: 0.3rem 0.5rem;
		font-family: 'Heading';
		font-style: italic;
		color: white;
		background: var(--color-primary-700);
	}

	.unknown {
		display: flex;
		height: 100%;
		align-items: center;
		justify-content: center;
		font-family: 'Heading';
		font-size: 6rem;
		color: var(--unknown);
	}

	.unknown.small {
		font-size: calc(var(--square) * 0.6);
	}

	.row {
		display: flex;
		gap: var(--gap);
		margin-left: calc(var(--step) * (var(--square) + var(--gap)));
	}

	/*
	 * Like the ui package's CardSquare: a thick left edge in the class color, darker in light mode and
	 * lighter in dark mode, then a thin class color border and a thin white one around the art.
	 */
	.slot {
		position: relative;
		display: flex;
		width: var(--square);
		height: var(--square);
		padding: 0;
		border: none;
		border-left: 5px solid var(--edge);
		background: var(--slot-ground);
		cursor: pointer;
	}

	:global(.dark) .slot {
		border-left-color: var(--edge-dark);
	}

	.layers {
		display: flex;
		flex: 1;
		min-width: 0;
		border: 1px solid var(--edge-accent);
	}

	.art {
		display: flex;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		border: 1px solid white;
	}

	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.slot:hover {
		filter: brightness(1.15);
	}

	.slot.picked {
		z-index: 1;
		outline: 3px solid var(--cursor-1);
		outline-offset: 1px;
		transform: scale(1.1);
	}

	.slot.picked.second {
		outline-color: var(--cursor-2);
	}

	/* Pressed in while held. */
	.slot:active:not(:disabled) {
		filter: brightness(0.8);
		transform: scale(0.92);
	}

	.slot.picked:active:not(:disabled) {
		transform: scale(1.02);
	}

	.slot:focus-visible:not(.picked) {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.slot:disabled {
		opacity: 0.35;
		cursor: not-allowed;
		filter: none;
	}

	.slot.empty {
		border: 1px solid var(--empty-edge);
		background: var(--empty-ground);
		cursor: default;
	}

	/* The padding leans left and down to put the slanted heading letters in the middle. */
	.tag {
		position: absolute;
		top: -0.6rem;
		left: -0.4rem;
		display: flex;
		height: 1.05rem;
		align-items: center;
		padding: 0.12rem 0.38rem 0 0.22rem;
		font-family: 'Heading';
		font-size: 0.7rem;
		font-style: italic;
		line-height: 1;
		color: white;
		background: var(--color-survivor-600);
		border: 1px solid white;
	}

	.second .tag {
		right: -0.4rem;
		left: auto;
		background: var(--color-guardian-600);
	}

	/* A white square shooting out of a clicked square and slowing as it fades. */
	.burst {
		position: absolute;
		inset: -3px;
		z-index: 2;
		border: 3px solid white;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.15);
		pointer-events: none;
		animation: burst 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
	}

	@keyframes burst {
		from {
			opacity: 0.9;
			transform: scale(1);
		}

		to {
			opacity: 0;
			transform: scale(1.8);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.burst {
			display: none;
		}
	}

	.hint {
		margin-top: 0.75rem;
		font-size: 0.75rem;
		text-align: center;
		color: var(--ink-soft);
	}
</style>
