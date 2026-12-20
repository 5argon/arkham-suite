<script lang="ts" module>
	export type Option<T = string> = {
		value: T;
		label: string;
	};

	export type OptionGroup<T = string> = {
		groupLabel: string;
		options: Option<T>[];
	};

	export type OptionOrGroup<T = string> = Option<T> | OptionGroup<T>;

	export function isGroup<T>(item: OptionOrGroup<T>): item is OptionGroup<T> {
		return 'groupLabel' in item;
	}
</script>

<!--
 @component
 Styled dropdown/select component. `options` accepts either a flat array of
 `Option` values or a mixed array of `Option` and `OptionGroup` (which renders
 as `<optgroup>` elements).
 -->
<script lang="ts" generics="T extends string | number">
	import { FaIconType } from '../icon/fa-icon-type.js';
	import FaIcon from '../icon/FaIcon.svelte';
	import FormLabelWithHelp from './FormLabelWithHelp.svelte';

	export type { Option, OptionGroup, OptionOrGroup };

	interface Prop {
		/**
		 * Bindable selected value.
		 */
		value: T;

		/**
		 * Flat options or a mix of plain options and labelled option groups.
		 */
		options: OptionOrGroup<T>[];

		/**
		 * Text over the dropdown.
		 */
		label: string;

		/**
		 * Callback when selection changes.
		 */
		onchange?: (value: T) => void;

		/**
		 * Name attribute for the select element.
		 */
		name?: string;

		/**
		 * Disable the dropdown.
		 */
		disabled?: boolean;

		/** Visually hide the label (kept as the select's `aria-label`). */
		hideLabel?: boolean;
	}

	let { value = $bindable(), options, label, onchange, name, disabled, hideLabel }: Prop = $props();

	const firstOption = $derived(
		options.length === 0 ? null : isGroup(options[0]) ? options[0].options[0] : options[0]
	);
	const isNumeric = $derived(firstOption != null && typeof firstOption.value === 'number');

	function handleChange(e: Event & { currentTarget: HTMLSelectElement }) {
		const target = e.currentTarget;
		const selectedValue = target.value;
		if (isNumeric) {
			value = Number(selectedValue) as T;
		} else {
			value = selectedValue as T;
		}
		if (onchange) {
			onchange(value);
		}
	}
</script>

{#snippet control()}
	<div class="relative">
		<select
			id={name}
			{name}
			{disabled}
			{value}
			aria-label={hideLabel ? label : undefined}
			onchange={handleChange}
			class="
				text-primary-900 focus:ring-primary-500/50 w-full appearance-none rounded-lg border border-white/40
				bg-white/30
				px-3
				py-1 pr-10
				shadow-lg backdrop-blur-xl
				transition-all duration-200
				hover:bg-white/40 focus:ring-2
				focus:outline-none disabled:cursor-not-allowed disabled:opacity-50
				dark:border-white/20 dark:bg-black/20
				dark:text-white dark:hover:bg-black/30
			"
		>
			{#each options as item (isGroup(item) ? `group:${item.groupLabel}` : item.value)}
				{#if isGroup(item)}
					<optgroup label={item.groupLabel}>
						{#each item.options as opt (opt.value)}
							<option value={opt.value}>{opt.label}</option>
						{/each}
					</optgroup>
				{:else}
					<option value={item.value}>{item.label}</option>
				{/if}
			{/each}
		</select>
		<div
			class="text-primary-600 dark:text-primary-400 pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3"
		>
			<FaIcon duotone icon={FaIconType.Dropdown} />
		</div>
	</div>
{/snippet}

<div>
	{#if hideLabel}
		{@render control()}
	{:else}
		<FormLabelWithHelp {label}>
			{@render control()}
		</FormLabelWithHelp>
	{/if}
</div>
