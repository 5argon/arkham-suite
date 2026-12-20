<!--
@component
Tags or compounds with their short descriptions, one below the other.
-->
<script lang="ts">
	import type { TagTexts } from '$lib/tag-text';
	import TagName from './TagName.svelte';
	import TagText from './TagText.svelte';

	interface Prop {
		ids: readonly string[];
		texts: TagTexts;
		/** How all of the names start, if they do. */
		prefix?: string;
	}
	const { ids, texts, prefix }: Prop = $props();
</script>

<dl class="text-sm">
	{#each ids as id (id)}
		<div
			class="border-primary-200 dark:border-primary-800 grid gap-x-4 border-b py-1.5 last:border-b-0 md:grid-cols-[17rem_1fr]"
		>
			<dt><TagName {id} {prefix} /></dt>
			<dd><TagText markdown={texts.of(id)?.short ?? ''} /></dd>
		</div>
	{/each}
</dl>
