<!--
@component
The parameters of a tag: what each means, and every value it has, to narrow the tag's page to. Each value
added finds fewer cards, and the rest say how many would be left with them too.
-->
<script lang="ts">
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import { parameterValues } from '@5argon/arkham-life-ui/buildql';
	import { holdsValue, isBetween, type BaseTagType } from '@5argon/arkham-tags';
	import { page } from '$app/state';
	import { refineHere } from '$lib/navigation/go-sideways';
	import * as m from '$lib/paraglide/messages.js';
	import { cardsWhere, serializeWhere, withParams } from '$lib/tag-explorer';
	import { parametersOf } from '$lib/tag-study';
	import type { TagTexts } from '$lib/tag-text';
	import ParameterValueChip from './ParameterValueChip.svelte';
	import TagText from './TagText.svelte';

	interface Prop {
		type: BaseTagType;
		/** What the page is narrowed to, and what it leaves out. */
		where?: Record<string, unknown>;
		unless?: Record<string, unknown>;
		texts: TagTexts;
	}
	const { type, where = {}, unless, texts }: Prop = $props();

	const parameters = $derived(parametersOf(type));

	/** The values pressed for a parameter: those of a range, when a compound's member asks one. */
	function askedOf(name: string): string[] {
		if (!(name in where)) return [];
		const asked = where[name];
		if (!isBetween(asked)) return parameterValues(asked);
		const values = parameters.find((p) => p.name === name)?.values ?? [];
		return values.map(({ value }) => value).filter((value) => holdsValue(Number(value), asked));
	}

	/** What the page is narrowed to after pressing a value. */
	function pressed(name: string, value: string): Record<string, unknown> {
		const asked = askedOf(name);
		const values = asked.includes(value) ? asked.filter((v) => v !== value) : [...asked, value];
		const { [name]: _, ...others } = where;
		if (values.length === 0) return others;
		return { ...others, [name]: values.length === 1 ? values[0] : values };
	}

	function narrow(to: Record<string, unknown>) {
		const isWhole = Object.keys(to).length === 0;
		refineHere(withParams(page.url, { where: isWhole ? null : serializeWhere(to) }));
	}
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
							{#each values as { value } (value)}
								{@const isOn = askedOf(name).includes(value)}
								{@const next = pressed(name, value)}
								<ParameterValueChip
									cards={cardsWhere(type, isOn ? where : next, unless).length}
									{isOn}
									onToggle={() => narrow(next)}
									{value}
								/>
							{/each}
						</div>
					</dd>
				</div>
			{/each}
		</dl>
	</section>
{/if}
