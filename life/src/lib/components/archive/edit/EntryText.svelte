<!--
@component
A campaign-data log entry's text with Arkham inline markup (`[skull]`, `**bold**`, `*italic*`),
its first letter capitalized (the `-en` text is lowercase so it can splice into sentences).
-->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import type { EnEntry } from '@5argon/arkham-campaign-data';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';

	interface Props {
		en: EnEntry;
		/** Optional already-substituted text (e.g. `#X#` replaced); defaults to `en.text`. */
		text?: string;
		class?: string;
	}

	let { en, text, class: className = '' }: Props = $props();
	const display = $derived(capitalizeFirst(text !== undefined ? text : en.text));
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -->
<span class={className}>{@html safeMarkup(display)}</span>
