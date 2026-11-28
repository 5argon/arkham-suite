<!-- @component Investigators one per row: portrait, name linking to their page, an optional caption, and a trailing cell. -->
<script lang="ts" generics="T extends { code: string }">
	import type { Snippet } from 'svelte';
	import { cardByCode } from '$lib/card-data';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { InvestigatorPortrait, classTone } from '$lib/components/profile/_primitives';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';

	let {
		items,
		caption,
		trailing
	}: {
		items: T[];
		/** A muted line under the name. */
		caption?: (item: T) => string;
		trailing?: Snippet<[T]>;
	} = $props();

	const ctx = getProfileContext();
	const href = (code: string) => `${ctx.base}/investigators/${investigatorSlug(code)}`;
</script>

<ul class="divide-primary-100 dark:divide-primary-800/60 divide-y">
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
					{card?.name ?? item.code}
				</a>
				{#if caption}
					<p class="text-primary-500 truncate text-xs">{caption(item)}</p>
				{/if}
			</div>
			{#if trailing}
				<div class="shrink-0 text-right text-sm tabular-nums">{@render trailing(item)}</div>
			{/if}
		</li>
	{/each}
</ul>
