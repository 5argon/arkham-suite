<!--
@component
A prefix where it's only named, not a chip to press: a section or a column of tags that start with it.
-->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import type { TagType } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { countsInWords, countsOfTags } from '$lib/tag-explorer';

	interface Prop {
		/** With its dash: `deck-draw-`. */
		name: string;
		/** Its tags, to say what it is and how many tags and cards it has. Leave out where there's no room. */
		tags?: readonly TagType[];
	}
	const { name, tags }: Prop = $props();
</script>

<FaIcon duotone icon={FaIconType.TagPrefix} />
<span class="font-semibold">{name}</span>
{#if tags}
	<span class="text-primary-700 dark:text-primary-300 text-sm font-normal"
		>{m.tool_tag_explorer_prefix()} · {countsInWords(countsOfTags(tags))}</span
	>
{/if}
