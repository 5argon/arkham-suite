<!-- 
 @component
 Block level text input field.
 -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from '../button/Button.svelte';
	import FieldFeedback, { type Feedback } from './FieldFeedback.svelte';
	import FormLabelWithHelp from './FormLabelWithHelp.svelte';
	import TextBox from './TextBox.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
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
		 * Placeholder text for the input.
		 */
		placeholder?: string;

		/** Beside the box, on its line: a button that acts on this input (Remove). */
		trailing?: Snippet;

		/**
		 * Shows a button to the right of the input that runs `onSubmit`.
		 */
		submittable?: {
			submitText: string;
			onSubmit: () => void;
		};

		/**
		 * Disable the input and show a loading spinner.
		 */
		loading?: boolean;

		/**
		 * Define to reserve space for message below the box: one line, growing for a longer
		 * message. It will stay hidden until a message is set.
		 */
		feedback?: Feedback;

		/**
		 * Define to display an icon next to the label, shows a tooltip on hover.
		 */
		help?: string;

		/**
		 * Longer help text as raw markdown. When provided, renders a clickable button
		 * that opens a modal — better for mobile and multi-paragraph explanations.
		 */
		helpMd?: string;

		/** Where the help is written, opened in a new tab by the help button. */
		helpHref?: string;
		/** A note on the field, shown on hover over an asterisk after the label. */
		labelNote?: string;

		/**
		 * Callback when input changes. Receives the new value.
		 */
		oninput?: (value: string) => void;

		/**
		 * Callback when input loses focus.
		 */
		onblur?: () => void;
	}
	let {
		label,
		value = $bindable(),
		placeholder,
		submittable,
		trailing,
		loading,
		feedback,
		help,
		helpMd,
		helpHref,
		labelNote,
		oninput,
		onblur
	}: Prop = $props();

	let disabled = $derived(loading || false);
</script>

<div class="mb-2">
	<FormLabelWithHelp {label} {help} {helpMd} {helpHref} {labelNote}>
		<TextBox bind:value {disabled} {placeholder} {oninput} {onblur} />
		{#if loading}
			<div class="absolute right-2">
				<div
					class="border-primary-200 border-l-primary-800 h-6 w-6 animate-spin rounded-full border-4"
				></div>
			</div>
		{:else if submittable}
			<span class="ml-1"
				><Button
					icon={FaIconType.RightSingle}
					hideLabel
					label={submittable.submitText}
					onClick={() => {
						submittable.onSubmit();
					}}
				/>
			</span>
		{/if}
		{#if trailing}<span class="ml-2 shrink-0">{@render trailing()}</span>{/if}
	</FormLabelWithHelp>
	{#if feedback}
		<FieldFeedback {feedback} />
	{/if}
</div>
