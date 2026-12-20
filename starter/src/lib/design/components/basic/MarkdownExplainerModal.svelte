<!--
@component
A picture and a page of markdown, explaining something a button on a page offers to explain.
-->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';

	import Markdown from './Markdown.svelte';

	interface Prop {
		isOpen: boolean;
		onClose: () => void;
		title: string;
		/**
		 * A picture above the words, if it has one.
		 */
		image?: string;
		source: string;
	}
	const { isOpen, onClose, title, image, source }: Prop = $props();
</script>

<Modal {isOpen} {onClose} maxWidth="lg" {title}>
	<div class="flex flex-col items-center gap-4">
		{#if image}
			<img alt={title} class="w-full max-w-[500px] rounded" src={image} />
		{/if}
		<div class="w-full">
			<Markdown {source} />
		</div>
	</div>
</Modal>
