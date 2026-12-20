<!--
@component
The parameters of a tag: what each means, and every value it has, going to the cards with that value.
-->
<script lang="ts">
	import { SectionSeparator, TextButton } from '@5argon/arkham-life-ui';
	import type { TagType } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { parametersHref, tagHref, tagMatchesWhere } from '$lib/tag-explorer';
	import { parametersOf } from '$lib/tag-study';
	import type { TagTexts } from '$lib/tag-text';
	import ParameterValueChip from './ParameterValueChip.svelte';
	import TagText from './TagText.svelte';

	interface Prop {
		type: TagType;
		/** What the page is narrowed to, to mark those values. */
		where?: Record<string, unknown>;
		texts: TagTexts;
	}
	const { type, where, texts }: Prop = $props();

	const parameters = $derived(parametersOf(type));
	const isOn = (name: string, value: string) =>
		where !== undefined &&
		name in where &&
		tagMatchesWhere({ type, [name]: value || undefined } as never, { [name]: where[name] });
</script>

{#if parameters.length > 0}
	<section class="mb-4">
		<SectionSeparator inner title={m.tool_tag_explorer_parameters()} />
		<dl class="text-sm">
			{#each parameters as { name, values } (name)}
				<div
					class="border-primary-200 dark:border-primary-800 grid items-baseline gap-x-4 gap-y-1 border-b py-2 last:border-b-0 md:grid-cols-[10rem_1fr]"
				>
					<dt class="text-primary-900 dark:text-primary-100 font-semibold">{name}</dt>
					<dd>
						<TagText markdown={texts.parameter(name, type)} />
						<div class="mt-1.5 flex flex-wrap gap-1.5">
							{#each values as { value, cards } (value)}
								<ParameterValueChip
									{cards}
									href={isOn(name, value) ? tagHref(type) : tagHref(type, { [name]: value })}
									isOn={isOn(name, value)}
									{value}
								/>
							{/each}
						</div>
					</dd>
				</div>
			{/each}
		</dl>
		<TextButton label={m.tool_tag_explorer_all_parameters()} onClick={parametersHref} />
	</section>
{/if}
