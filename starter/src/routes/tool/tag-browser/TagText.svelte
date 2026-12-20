<!--
@component
A text about a tag. Its card links work inside a `CardLinkArea`.
-->
<script lang="ts">
	import { tagTextHtml } from '$lib/tag-text';

	interface Prop {
		markdown: string;
	}
	const { markdown }: Prop = $props();
</script>

<div class="tag-text text-primary-900 dark:text-primary-100 text-sm">
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html tagTextHtml(markdown)}
</div>

<style>
	.tag-text :global(p:not(:first-child)),
	.tag-text :global(ul:not(:first-child)) {
		margin-top: 0.75rem;
	}
	.tag-text :global(ul) {
		list-style: disc;
		padding-left: 1.25rem;
	}
	.tag-text :global(code) {
		font-family: inherit;
		font-weight: 600;
	}
	.tag-text :global(a:hover),
	.tag-text :global(.card-link:hover) {
		text-decoration: underline;
	}
	.tag-text :global(.card-link) {
		cursor: pointer;
		text-decoration: underline dotted;
		text-underline-offset: 2px;
	}
</style>
