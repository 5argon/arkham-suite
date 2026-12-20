<!--
@component
What a tag or compound tag means, at the top of its page: the short description, the long one, and the
ones it is compared with.
-->
<script lang="ts">
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { TagTexts } from '$lib/tag-text';
	import TagList from './TagList.svelte';
	import TagText from './TagText.svelte';

	interface Prop {
		id: string;
		texts: TagTexts;
	}
	const { id, texts }: Prop = $props();

	const text = $derived(texts.of(id));
	const lookAlikes = $derived(texts.lookAlikes(id));
</script>

{#if text}
	<div class="mb-4 space-y-3">
		<TagText markdown={text.short} />
		{#if text.long}<TagText markdown={text.long} />{/if}
	</div>
{/if}
{#if lookAlikes.length > 0}
	<section class="mb-4">
		<SectionSeparator inner title={m.tool_tag_explorer_compare()} />
		<TagList names={lookAlikes} {texts} />
	</section>
{/if}
