<!--
@component
This put the title in &lt;h1&gt;, so no other places in the page should have &lt;h1&gt;.
-->
<script module lang="ts">
	interface Props {
		title: string;
		description?: string;
		/**
		 * Shown over the title.
		 */
		image?: string;
		/**
		 * The page's guide, under the description. Opens in a new tab, so the page stays where it is.
		 */
		guide?: { href: string; label: string };
	}
</script>

<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import Divider from '../layout/Divider.svelte';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	const { title, description, image, guide }: Props = $props();
</script>

<hgroup>
	{#if image}
		<div class="image mx-auto max-w-full rounded bg-cover" style="--bg-image:url({image})"></div>
	{/if}
	<h1
		in:fade={{ duration: 150 }}
		class:image-on={image}
		class="text-secondary-900 dark:text-secondary-100 text-center text-2xl font-bold sm:text-4xl"
	>
		{title}
	</h1>
	{#if description}
		<p
			in:fade|global={{ duration: 90, delay: 30 }}
			class="bg-primary-200 dark:bg-primary-700 text-primary-900 dark:text-primary-100 mx-auto rounded px-3 py-2 text-sm sm:px-8 sm:py-4 sm:text-base"
		>
			{description}
		</p>
	{/if}
	{#if guide}
		<div class="mt-3 text-center">
			<a
				href={guide.href}
				target="_blank"
				rel="noopener"
				class="border-primary-400 dark:border-primary-500 bg-primary-100 dark:bg-primary-800 text-primary-800 dark:text-primary-200 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm shadow-sm hover:brightness-105 active:brightness-100 dark:hover:brightness-110 dark:active:brightness-125"
			>
				<FaIcon duotone icon={FaIconType.Manual} />
				<span>{guide.label}</span>
				<span class="text-xs opacity-70"><FaIcon icon={FaIconType.ExternalLink} /></span>
			</a>
		</div>
	{/if}
</hgroup>

<Divider type="diamond" />

<style>
	h1 {
		font-family: 'Heading';
	}

	p {
		max-width: 600px;
	}

	.image-on {
		position: relative;
		top: -1rem;
	}

	.image {
		width: 500px;
		height: 150px;
		background-image: var(--bg-image);
		mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
	}
</style>
