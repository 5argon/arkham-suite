<!-- 
 @component
 Block level text area (multi-line input) field.
 -->
<script lang="ts">
	import FieldFeedback, { type Feedback } from './FieldFeedback.svelte';
	import FormLabelWithHelp from './FormLabelWithHelp.svelte';

	interface Prop {
		/**
		 * Bindable.
		 */
		value: string;

		/**
		 * Text over the input.
		 */
		label: string;

		/**
		 * Placeholder text for the textarea.
		 */
		placeholder?: string;

		/**
		 * Number of rows to display.
		 */
		rows?: number;

		/**
		 * Disable the textarea and show a loading spinner.
		 */
		loading?: boolean;

		/**
		 * Define to reserve space for message below the box.
		 * It will stay hidden until a message is set.
		 */
		feedback?: Feedback;

		/**
		 * Define to display an icon next to the label, shows a tooltip on hover.
		 */
		help?: string;

		/**
		 * Callback when input changes.
		 */
		oninput?: () => void;

		/**
		 * Callback when input loses focus.
		 */
		onblur?: () => void;
	}
	let {
		label,
		value = $bindable(),
		placeholder,
		rows = 5,
		loading,
		feedback,
		help,
		oninput,
		onblur
	}: Prop = $props();
	let disabled = $derived(loading || false);
</script>

<div class="mb-2">
	<FormLabelWithHelp {label} {help}>
		<textarea
			bind:value
			{disabled}
			{placeholder}
			{rows}
			{oninput}
			{onblur}
			class="border-primary-600 disabled:bg-primary-400 dark:disabled:bg-primary-600 bg-primary-200 disabled:text-primary-500 w-full rounded border-2 p-2 font-mono text-sm"
		></textarea>
		{#if loading}
			<div class="absolute top-8 right-2">
				<div
					class="border-primary-200 border-l-primary-800 h-6 w-6 animate-spin rounded-full border-4"
				></div>
			</div>
		{/if}
	</FormLabelWithHelp>
	{#if feedback}
		<FieldFeedback {feedback} />
	{/if}
</div>
