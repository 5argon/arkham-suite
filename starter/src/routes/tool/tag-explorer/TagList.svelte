<!--
@component
Tags, compound tags or prefixes with their short descriptions, one below the other.
-->
<script lang="ts">
	import type { TagTexts } from '$lib/tag-text';
	import TagChip from './TagChip.svelte';
	import TagText from './TagText.svelte';

	interface Prop {
		names: readonly string[];
		texts: TagTexts;
		/** How all of the names start, if they do. */
		shared?: string;
		/** Called with the one that is pressed, instead of going to its page. */
		onPick?: (name: string) => void;
	}
	const { names, texts, shared, onPick }: Prop = $props();
</script>

<dl class="text-sm">
	{#each names as name (name)}
		<div
			class="border-primary-200 dark:border-primary-800 grid items-center gap-x-4 gap-y-1 border-b py-1.5 last:border-b-0 md:grid-cols-[20rem_1fr]"
		>
			<dt><TagChip {name} onClick={onPick && (() => onPick(name))} {shared} /></dt>
			<dd><TagText markdown={texts.of(name)?.short ?? ''} /></dd>
		</div>
	{/each}
</dl>
