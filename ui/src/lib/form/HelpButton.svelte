<!--
@component
A "?" button for the control's long-form help: a link to it in a new tab (`helpHref`), or a modal
with it. Shared by the form controls that accept `helpHref` / `helpMd` / `helpContent` (Checkbox,
FormLabelWithHelp).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import HelpIcon from './HelpIcon.svelte';
	import MarkdownModal from '../layout/MarkdownModal.svelte';
	import Modal from '../layout/Modal.svelte';
	import * as m from '../paraglide/messages.js';

	interface Prop {
		/** The control's label — titles the modal and names the button for assistive tech. */
		label: string;
		/** Help text as raw markdown, rendered in a MarkdownModal. */
		helpMd?: string;
		/** Rich help as a snippet (takes precedence over `helpMd`), rendered in a plain Modal. */
		helpContent?: Snippet;
		/** Where the help is written, such as a guide's section: opened in a new tab instead of a
		 *  modal. Takes precedence over the others. */
		helpHref?: string;
		/** Extra classes on the button (its spacing from the control). */
		class?: string;
	}
	const { label, helpMd, helpContent, helpHref, class: klass = '' }: Prop = $props();

	let open = $state(false);
</script>

{#if helpHref}
	<!-- eslint-disable svelte/no-navigation-without-resolve -- the consuming site's address, opened in a new tab -->
	<a
		href={helpHref}
		target="_blank"
		rel="noopener"
		class="text-primary-500/50 hover:text-primary-500 focus:outline-none {klass}"
		aria-label={m.form_help_learn_more({ label })}
	>
		<HelpIcon />
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button
		type="button"
		class="text-primary-500/50 hover:text-primary-500 cursor-pointer focus:outline-none {klass}"
		onclick={() => (open = true)}
		aria-label={m.form_help_learn_more({ label })}
	>
		<HelpIcon />
	</button>
{/if}
{#if helpContent && !helpHref}
	<Modal isOpen={open} onClose={() => (open = false)} title={label}>
		{@render helpContent()}
	</Modal>
{:else if helpMd && !helpHref}
	<MarkdownModal source={helpMd} isOpen={open} onClose={() => (open = false)} title={label} />
{/if}
