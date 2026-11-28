<!-- @component An investigator's square portrait in their class colour; links to their page when given `href`. -->
<script lang="ts">
	import { getCardImagePath } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { classTone } from './class-tone';

	let {
		code,
		href = null,
		size = 'h-12 w-12',
		dim = false,
		badge = null,
		marked = false,
		title
	}: {
		code: string;
		href?: string | null;
		/** Tailwind size classes. */
		size?: string;
		/** Greyed out: never played. */
		dim?: boolean;
		/** A count in the corner. */
		badge?: number | string | null;
		/** A dot in the corner, e.g. a first appearance. */
		marked?: boolean;
		/** Native tooltip; defaults to the investigator's name. */
		title?: string;
	} = $props();

	const card = $derived(cardByCode(code));
	const name = $derived(card?.name ?? code);
	const tone = $derived(classTone(card?.cardClass?.class1));
</script>

{#snippet portrait()}
	<span
		class="{size} {tone.border} relative block shrink-0 overflow-hidden rounded border-2"
	>
		<img
			src={getCardImagePath(code, 'square')}
			alt={name}
			title={title ?? name}
			loading="lazy"
			class="h-full w-full object-cover {dim ? 'opacity-30 grayscale' : ''}"
		/>
		{#if marked}
			<span
				class="bg-secondary-500 absolute top-0.5 right-0.5 h-2 w-2 rounded-full ring-1 ring-white dark:ring-black"
			></span>
		{/if}
		{#if badge != null}
			<span
				class="bg-primary-700/90 absolute right-0 bottom-0 rounded-tl px-1 text-[0.65rem] leading-tight font-bold text-white tabular-nums"
			>
				{badge}
			</span>
		{/if}
	</span>
{/snippet}

{#if href}
	<a {href} class="block shrink-0 hover:opacity-80" aria-label={name}>{@render portrait()}</a>
{:else}
	{@render portrait()}
{/if}
