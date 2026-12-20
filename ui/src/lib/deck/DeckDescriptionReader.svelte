<!--
@component
A deck's whole description, under a bar that stays in view with the button to close it.
-->
<script lang="ts">
	import { type CardResolver } from '@5argon/arkham-kohaku';
	import Button from '../button/Button.svelte';
	import * as m from '../paraglide/messages.js';
	import ArkhamdbMarkdownRenderer from '../card/ArkhamdbMarkdownRenderer.svelte';
	import type { CardTextHtml } from '../card/card-text.js';

	interface Prop {
		descriptionMd: string;
		cardResolver?: CardResolver;
		/**
		 * The text of a linked card, shown when hovering it, when the page has it.
		 */
		resolveText?: (code: string) => CardTextHtml | undefined;
		onClose: () => void;
	}

	const { descriptionMd, cardResolver, resolveText, onClose }: Prop = $props();
</script>

<div class="flex h-full flex-col">
	<div
		class="bg-primary-200 dark:bg-primary-800 border-primary-300 dark:border-primary-700 sticky top-0 z-10 flex justify-end border-b px-4 py-2"
	>
		<Button label={m.card_close_description()} onClick={onClose} />
	</div>

	<div class="bg-primary-50/40 dark:bg-primary-950/40 flex-1 p-4 xl:overflow-y-auto xl:p-6">
		<ArkhamdbMarkdownRenderer {descriptionMd} {cardResolver} {resolveText} />
	</div>
</div>
