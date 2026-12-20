<!--
@component
A base tag, compound tag or prefix by its name, going to its page unless `onClick` says otherwise. It
says how many cards have it, and for a prefix also how many tags it has.
-->
<script lang="ts">
	import { CardTagChip, type CardTagChipArg } from '@5argon/arkham-life-ui';
	import { resolve } from '$app/paths';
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
</script>

<CardTagChip
	{args}
	count={counts.cards}
	countLabel={countsInWords(counts)}
	{emphasized}
	kind={kindOf(name)}
	label={name}
	onClick={onClick ?? resolve(hrefOf(name) as '/')}
	{onMouseEnter}
	{onMouseLeave}
	{shared}
	tagCount={counts.tags}
/>
