<!--
@component
A clickable chip for a tag, with the icon and look of its kind: a base tag, a compound tag, or a prefix
that many tags share. It flows like text, so a long name wraps at its hyphens and the rest follows it. Its arguments are key/value pills, easy to read apart from the name, and badges
can say how many cards have it, and how many tags a prefix has. It only shows text it is given, so it doesn't need the tags package.
A page can tell what is hovered by its `data-tag`, the label, and `data-tag-count`, the badges in words.

Pass a URL string as `onClick` to render a real <a> anchor (so open-in-new-tab / middle-click
work); pass a function to render a <button>. Mirrors the Button component's onClick contract.
-->
<script lang="ts" module>
	import { FaIconType } from '../icon/fa-icon-type.js';

	export type CardTagKind = 'base' | 'compound' | 'prefix';

	/** The icon of each kind, wherever a tag is named. */
	export const cardTagIcons: Record<CardTagKind, FaIconType> = {
		base: FaIconType.Tag,
		compound: FaIconType.Tags,
		prefix: FaIconType.TagPrefix
	};

	export interface CardTagChipArg {
		/** The argument name as a search asks it, e.g. "value" or "cardType". */
		key: string;
		/** The already-formatted argument value, e.g. "1" or "fight". */
		value: string;
	}
</script>

<script lang="ts">
	import clsx from 'clsx';
	import FaIcon from '../icon/FaIcon.svelte';

	interface Prop {
		label: string;
		kind: CardTagKind;
		/** The start of the label that the ones around it share, shown lighter. */
		shared?: string;
		args?: CardTagChipArg[];
		/** How many cards have it, in a badge with a card icon. */
		count?: number;
		/** How many cards have it with any arguments, smaller after `count` and a slash when they differ. */
		allCount?: number;
		/** How many tags a prefix has, in a badge with a tag icon. */
		tagCount?: number;
		/** What the badges say in words, for a screen reader: "7 tags, 114 cards". */
		countLabel?: string;
		/** Draw attention with a ring — e.g. this base tag drives a hovered compound. */
		emphasized?: boolean;
		/**
		 * A URL string renders a real <a> anchor (open-in-new-tab / middle-click work); a function
		 * renders a <button>.
		 */
		onClick?: string | (() => void);
		onMouseEnter?: () => void;
		onMouseLeave?: () => void;
		/** Optional tooltip. */
		title?: string;
	}

	const {
		label,
		kind,
		shared = '',
		args = [],
		count,
		allCount,
		tagCount,
		countLabel,
		emphasized = false,
		onClick,
		onMouseEnter,
		onMouseLeave,
		title
	}: Prop = $props();

	const href = $derived(typeof onClick === 'string' ? onClick : undefined);
	const clickHandler = $derived(typeof onClick === 'function' ? onClick : undefined);

	const looks = {
		base: 'rounded border-primary-300 bg-primary-50 shadow-sm dark:border-primary-600 dark:bg-primary-800',
		compound:
			'rounded border-secondary-300 bg-secondary-50 shadow-sm dark:border-secondary-600 dark:bg-secondary-900',
		prefix:
			'rounded-full border-dashed border-primary-500 bg-primary-200/60 dark:border-primary-400 dark:bg-primary-900/60'
	};
	const highlighted = $derived(kind === 'compound');
	const sharedPart = $derived(label.startsWith(shared) ? shared : '');

	const chipClass = $derived(
		clsx(
			'inline-block max-w-full cursor-pointer border py-1 pr-1.5 pl-2 text-left text-sm leading-relaxed transition hover:brightness-105 active:brightness-100 dark:hover:brightness-110',
			looks[kind],
			emphasized && 'ring-secondary-400 dark:ring-secondary-400 ring-2 ring-offset-1 brightness-105'
		)
	);
</script>

{#snippet badge(icon: FaIconType, number: number, all?: number)}
	<span
		aria-hidden={countLabel ? 'true' : undefined}
		class={clsx(
			'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 align-middle text-xs leading-none font-semibold tabular-nums',
			highlighted
				? 'bg-secondary-500/15 text-secondary-700 dark:bg-secondary-400/20 dark:text-secondary-200'
				: 'bg-primary-500/15 text-primary-600 dark:bg-primary-400/20 dark:text-primary-200'
		)}
	>
		<span class="text-[0.85em] opacity-70"><FaIcon {icon} /></span><span
			>{number}{#if all !== undefined && all !== number}<span
					class="text-[0.75em] font-normal opacity-70">/{all}</span
				>{/if}</span
		>
	</span>
{/snippet}

{#snippet chipInner()}
	<span class="mr-0.5"><FaIcon duotone icon={cardTagIcons[kind]} /></span>
	<span
		class={clsx(
			'font-medium wrap-break-word',
			highlighted
				? 'text-secondary-800 dark:text-secondary-100'
				: 'text-primary-800 dark:text-primary-100'
		)}
	>
		{#if sharedPart}<span class="font-normal opacity-60">{sharedPart}</span>{/if}{label.slice(
			sharedPart.length
		)}
	</span>

	{#each args as arg (arg.key)}
		<!-- eslint-disable-next-line svelte/no-useless-mustaches -- a space before each, which a plain space at the start of the block would lose, so they stand apart and the chip can wrap between them like words -->
		{' '}<span
			class={clsx(
				'inline-flex max-w-full items-baseline gap-1 rounded px-1.5 py-0.5 align-middle text-xs leading-tight',
				highlighted
					? 'bg-secondary-200/70 dark:bg-secondary-700/60'
					: 'bg-primary-200/70 dark:bg-primary-700/60'
			)}
		>
			<span
				class={clsx(
					'opacity-60',
					highlighted
						? 'text-secondary-900 dark:text-secondary-200'
						: 'text-primary-900 dark:text-primary-200'
				)}>{arg.key}</span
			>
			<span
				class={clsx(
					'font-semibold tabular-nums',
					highlighted
						? 'text-secondary-950 dark:text-secondary-50'
						: 'text-primary-950 dark:text-primary-50'
				)}>{arg.value}</span
			>
		</span>
	{/each}

	{#if tagCount !== undefined}
		{@render badge(FaIconType.Tag, tagCount)}
	{/if}
	{#if count !== undefined}
		{@render badge(FaIconType.CardViewModeScans, count, allCount)}
	{/if}
	{#if countLabel}<span class="sr-only">{countLabel}</span>{/if}
{/snippet}

{#if href !== undefined}
	<a
		{href}
		{title}
		data-tag={label}
		data-tag-count={countLabel}
		onmouseenter={onMouseEnter}
		onmouseleave={onMouseLeave}
		class={chipClass}
	>
		{@render chipInner()}
	</a>
{:else}
	<button
		type="button"
		{title}
		data-tag={label}
		data-tag-count={countLabel}
		onclick={clickHandler}
		onmouseenter={onMouseEnter}
		onmouseleave={onMouseLeave}
		class={chipClass}
	>
		{@render chipInner()}
	</button>
{/if}
