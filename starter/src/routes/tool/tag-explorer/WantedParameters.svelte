<!--
@component
Picks what the parameters of a tag have to be: a number from one to another, or any of some words.
-->
<script lang="ts">
	import { Dropdown } from '@5argon/arkham-life-ui';
	import type { BaseTagType } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { asksNothing, isNumber, type WantedParameter } from '$lib/tag-conditions';
	import { parametersOf } from '$lib/tag-study';
	import type { TagTexts } from '$lib/tag-text';
	import ParameterValueChip from './ParameterValueChip.svelte';
	import TagText from './TagText.svelte';

	interface Prop {
		type: BaseTagType;
		wanted: WantedParameter[];
		onChange: (wanted: WantedParameter[]) => void;
		texts: TagTexts;
	}
	const { type, wanted, onChange, texts }: Prop = $props();

	const wantedOf = (name: string): WantedParameter =>
		wanted.find((w) => w.name === name) ?? { name, values: [] };

	function change(to: WantedParameter) {
		const others = wanted.filter(({ name }) => name !== to.name);
		onChange(asksNothing(to) ? others : [...others, to]);
	}

	function toggle(name: string, value: string) {
		const old = wantedOf(name);
		const values = old.values.includes(value)
			? old.values.filter((v) => v !== value)
			: [...old.values, value];
		change({ ...old, values });
	}

	const ANY = '';

	function changeRange(name: string, end: 'from' | 'to', picked: string) {
		const { from, to, ...old } = wantedOf(name);
		const range = { from, to, [end]: picked === ANY ? undefined : Number(picked) };
		// Moving one end past the other takes it along.
		if (range.from !== undefined && range.to !== undefined && range.from > range.to) {
			range.from = range.to = Number(picked);
		}
		change({
			...old,
			...(range.from === undefined ? {} : { from: range.from }),
			...(range.to === undefined ? {} : { to: range.to })
		});
	}
</script>

<dl class="border-primary-300 dark:border-primary-700 mt-2 ml-3 space-y-3 border-l-2 pl-3 text-sm">
	{#each parametersOf(type) as { name, values } (name)}
		{@const asked = wantedOf(name)}
		{@const numbers = values.map(({ value }) => value).filter(isNumber)}
		{@const hasRange = numbers.length > 1}
		<div>
			<dt class="text-primary-900 dark:text-primary-100 font-semibold">{name}</dt>
			<dd>
				<TagText markdown={texts.parameter(name, type)} />
				<div class="mt-1.5 flex flex-wrap items-center gap-1.5">
					{#if hasRange}
						{#each [{ end: 'from' as const, label: m.tool_tag_explorer_value_from() }, { end: 'to' as const, label: m.tool_tag_explorer_value_to() }] as { end, label } (end)}
							<span class="text-primary-900 dark:text-primary-100 inline-flex items-center gap-1.5">
								{label}
								<Dropdown
									hideLabel
									label="{name} {label}"
									onchange={(picked) => changeRange(name, end, picked)}
									options={[
										{ value: ANY, label: m.tool_tag_explorer_value_any() },
										...numbers.map((value) => ({ value, label: value }))
									]}
									value={asked[end] === undefined ? ANY : String(asked[end])}
								/>
							</span>
						{/each}
					{/if}
					{#each values as { value, cards } (value)}
						{#if !hasRange || !isNumber(value)}
							<ParameterValueChip
								{cards}
								isOn={asked.values.includes(value)}
								onToggle={() => toggle(name, value)}
								{value}
							/>
						{/if}
					{/each}
				</div>
			</dd>
		</div>
	{/each}
</dl>
