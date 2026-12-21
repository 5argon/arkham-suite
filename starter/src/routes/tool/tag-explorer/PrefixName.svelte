<!--
@component
A prefix where it's only named, not a chip to press: a section of tags that start with it.
-->
<script lang="ts">
	import { cardTagIcons, FaIcon } from '@5argon/arkham-life-ui';
	import type { BaseTagType } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { countsInWords, countsOfTags } from '$lib/tag-explorer';

	interface Prop {
		/** With its dash: `deck-draw-`. */
		name: string;
		tags: readonly BaseTagType[];
	}
	const { name, tags }: Prop = $props();
</script>

<FaIcon duotone icon={cardTagIcons.prefix} />
<span class="font-semibold">{name}</span>
<span class="text-primary-700 dark:text-primary-300 text-sm font-normal"
	>{m.tool_tag_explorer_prefix()} · {countsInWords(countsOfTags(tags))}</span
>
