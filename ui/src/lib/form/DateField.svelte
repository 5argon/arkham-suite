<!--
@component
A styled date input field using the same FormLabelWithHelp layout as other
form fields (TextInput, RadioButtons, etc.). A `clearable` one without a date reads "Not set", and
pressing it opens the calendar right away.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import FormLabelWithHelp from './FormLabelWithHelp.svelte';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import * as m from '../paraglide/messages.js';

	interface Prop {
		/** Label displayed above the input. */
		label: string;
		/** Bindable ISO date string (YYYY-MM-DD). Empty string means no date set. */
		value: string;
		/** Short tooltip shown via hover icon. */
		help?: string;
		/**
		 * Longer help text as raw markdown. When provided, renders a clickable
		 * button that opens a MarkdownModal.
		 */
		helpMd?: string;
		/** Rich modal help as a snippet (e.g. an mdsvex doc); see FormLabelWithHelp. */
		helpContent?: Snippet;
		/** Where the help is written, opened in a new tab by the help button. */
		helpHref?: string;
		/** HTML form field name for native form submission. */
		name?: string;
		disabled?: boolean;
		/**
		 * When true, displays a clear button that resets the value to an empty
		 * string. Useful for optional date fields where the user may want to
		 * indicate "no date set".
		 */
		clearable?: boolean;
		/** Optional callback when the value changes. */
		onchange?: (value: string) => void;
	}

	let {
		label,
		value = $bindable(),
		help,
		helpMd,
		helpContent,
		helpHref,
		name,
		disabled,
		clearable,
		onchange
	}: Prop = $props();

	// When clearable and empty, we show a placeholder instead of the date input.
	// This avoids the browser always rendering today's date as a placeholder.
	let showInput = $state(!!value);

	// If a value arrives from outside (e.g. initial data load), ensure input is shown.
	$effect(() => {
		if (value) showInput = true;
	});

	let inputEl = $state<HTMLInputElement>();
	/** An unseen date input over "Not set", whose calendar opens in the same press. */
	let pickerEl = $state<HTMLInputElement>();

	// A browser that can't open the calendar this way gets the date input, focused.
	$effect(() => {
		if (showInput && inputEl && !value) inputEl.focus();
	});

	function openPicker() {
		try {
			if (!pickerEl?.showPicker) throw new Error('no picker');
			pickerEl.showPicker();
		} catch {
			showInput = true;
		}
	}

	function handlePicked(e: Event) {
		const picked = (e.target as HTMLInputElement).value;
		if (!picked) return;
		value = picked;
		showInput = true;
		onchange?.(picked);
	}

	function handleChange(e: Event) {
		const target = e.target as HTMLInputElement;
		value = target.value;
		// If user dismissed the picker without choosing, go back to placeholder.
		if (!target.value) showInput = false;
		onchange?.(target.value);
	}

	function handleClear() {
		value = '';
		showInput = false;
		onchange?.('');
	}
</script>

<FormLabelWithHelp {label} {help} {helpMd} {helpContent} {helpHref} disableClick={true}>
	<div class="relative flex w-full items-center">
		<!-- Hidden input always present so form submission sends the empty value -->
		{#if name && !showInput}
			<input type="hidden" {name} value="" />
		{/if}

		{#if showInput || !clearable}
			<input
				bind:this={inputEl}
				type="date"
				{name}
				{disabled}
				{value}
				onchange={handleChange}
				onblur={() => {
					if (!value) showInput = false;
				}}
				class="bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-100 min-w-0 flex-1 border-0 py-1.5 pr-2 pl-2 text-sm focus:ring-0 focus:outline-none {clearable
					? 'rounded-l'
					: 'rounded'}"
			/>
			{#if clearable}
				<button
					type="button"
					onclick={handleClear}
					{disabled}
					aria-label={m.form_date_clear()}
					title={m.form_date_clear()}
					class="bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-200 hover:bg-primary-200 hover:text-primary-950 dark:hover:bg-primary-800 dark:hover:text-primary-50 active:bg-primary-300 dark:active:bg-primary-700 border-primary-200 dark:border-primary-800 flex cursor-pointer items-center self-stretch rounded-r border-0 border-l px-3 text-base transition-colors"
				>
					<FaIcon icon={FaIconType.Clear} />
				</button>
			{/if}
		{:else}
			<!-- Placeholder shown when clearable and no date is set -->
			<button
				type="button"
				onclick={openPicker}
				{disabled}
				class="bg-primary-50 dark:bg-primary-950 text-primary-400 hover:text-primary-300 dark:hover:text-primary-500 w-full rounded border-0 py-1.5 pr-2 pl-2 text-left text-sm transition-colors"
			>
				{m.form_date_not_set()}
			</button>
			<!-- Under the placeholder, so the calendar opens where the field is. -->
			<input
				bind:this={pickerEl}
				type="date"
				tabindex="-1"
				aria-hidden="true"
				{disabled}
				onchange={handlePicked}
				class="pointer-events-none absolute inset-0 h-full w-full opacity-0"
			/>
		{/if}
	</div>
</FormLabelWithHelp>
