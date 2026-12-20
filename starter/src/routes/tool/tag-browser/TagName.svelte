<!--
@component
A tag's name going to its page, with how many cards have it. The part that the names around it share is
lighter.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { isCompoundTagType } from '@5argon/arkham-tags';
	import { countOf, hrefOf } from '$lib/tag-browser';

	interface Prop {
		id: string;
		/** How its name starts, when the names around it start the same. */
		prefix?: string;
	}
	const { id, prefix = '' }: Prop = $props();

	const shared = $derived(id.startsWith(prefix) ? prefix : '');
	const color = $derived(
		isCompoundTagType(id)
			? 'text-secondary-800 dark:text-secondary-200'
			: 'text-primary-900 dark:text-primary-100'
	);
</script>

<a class="font-semibold wrap-anywhere hover:underline {color}" href={resolve(hrefOf(id) as '/')}
	>{#if shared}<span class="font-normal opacity-60">{shared}</span>{/if}{id.slice(shared.length)}</a
>
<span class="text-primary-600 dark:text-primary-400 text-xs tabular-nums">{countOf(id)}</span>
