<!--
@component
A base tag, compound tag or prefix by its name, going to its page unless `onClick` says otherwise. It
says how many cards have it, with the total beside a count narrowed by its arguments, and for a prefix
also how many tags it has.
-->
<script lang="ts">
	import { CardTagChip, type CardTagChipArg } from '@5argon/arkham-life-ui';
	import { resolve } from '$app/paths';
	import * as m from '$lib/paraglide/messages.js';
	import { countsInWords, countsOfName, hrefOf, kindOf } from '$lib/tag-explorer';

	interface Prop {
		/** The whole name, or a prefix with its dash: `cost-`. */
		name: string;
		args?: CardTagChipArg[];
		/** How many cards have it with these `args`, instead of at all. */
		count?: number;
		/** The start of the name that the ones around it share, shown lighter. */
		shared?: string;
		emphasized?: boolean;
		onClick?: string | (() => void);
		onMouseEnter?: () => void;
		onMouseLeave?: () => void;
	}
	const { name, args, count, shared, emphasized, onClick, onMouseEnter, onMouseLeave }: Prop =
		$props();

	const counts = $derived(count === undefined ? countsOfName(name) : { cards: count });
	/** With any arguments, beside a count narrowed by them. */
	const allCount = $derived(count === undefined ? undefined : countsOfName(name).cards);
	const countLabel = $derived(
		allCount === undefined || allCount === count
			? countsInWords(counts)
			: m.tool_tag_explorer_card_count_of_all({ count: counts.cards, all: allCount })
	);
</script>

<CardTagChip
	{args}
	{allCount}
	count={counts.cards}
	{countLabel}
	{emphasized}
	kind={kindOf(name)}
	label={name}
	onClick={onClick ?? resolve(hrefOf(name) as '/')}
	{onMouseEnter}
	{onMouseLeave}
	{shared}
	tagCount={counts.tags}
/>
