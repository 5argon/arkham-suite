<!-- @component Investigators one per row: portrait, name linking to their page, an optional caption, and a trailing figure or cell. -->
<script lang="ts" generics="T extends { code: string }">
	import type { Snippet } from 'svelte';
	import { cardByCode } from '$lib/card-data';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '../_framework/profile-context';
	import { classTone } from './class-tone';
	import InvestigatorPortrait from './InvestigatorPortrait.svelte';
	import { COUNT_MUTED, ROW_DIVIDER } from './tones';
	import WidgetEmpty from './WidgetEmpty.svelte';

	let {
		items,
		caption,
		figure,
		trailing,
		empty
	}: {
		items: T[];
		/** A muted line under the name. */
		caption?: (item: T) => string;
		/** A trailing figure: "3 campaigns". */
		figure?: (item: T) => string;
		/** A trailing cell, instead of `figure`. */
		trailing?: Snippet<[T]>;
		/** Shown when there are no rows. */
		empty?: string;
	} = $props();

	const ctx = getProfileContext();
	const href = (code: string) => `${ctx.base}/investigators/${investigatorSlug(code)}`;
</script>

{#if items.length}
	<ul class={ROW_DIVIDER}>
		{#each items as item (item.code)}
			{@const card = cardByCode(item.code)}
			<li class="flex items-center gap-3 py-1.5">
				<InvestigatorPortrait code={item.code} href={href(item.code)} size="h-9 w-9" />
				<div class="min-w-0 flex-1">
					<a
						href={href(item.code)}
						class="{classTone(card?.cardClass?.class1)
							.text} block truncate text-sm font-semibold hover:underline"
					>
						{investigatorName(item.code)}
					</a>
					{#if caption}
						<p class="text-primary-500 truncate text-xs">{caption(item)}</p>
					{/if}
				</div>
				{#if trailing}
					<div class="shrink-0 text-right text-sm tabular-nums">{@render trailing(item)}</div>
				{:else if figure}
					<div class="{COUNT_MUTED} shrink-0 text-right text-sm font-semibold tabular-nums">
						{figure(item)}
					</div>
				{/if}
			</li>
		{/each}
	</ul>
{:else if empty}
	<WidgetEmpty>{empty}</WidgetEmpty>
{/if}
