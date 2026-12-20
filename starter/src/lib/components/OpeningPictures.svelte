<!--
@component
The pictures a page opens with, under its title. They're at most 20rem tall, so the text still starts on the
first screen. Several share one row at the same height.
-->
<script lang="ts">
	interface Props {
		alt: string;
		/**
		 * With their size in pixels, which keeps their place while they load.
		 */
		pictures: { src: string; width: number; height: number }[];
	}
	const { alt, pictures }: Props = $props();
</script>

<div class="my-4 flex items-center justify-center gap-3 px-(--page-text-inset)">
	{#each pictures as { src, width, height } (src)}
		<img
			{alt}
			class="h-auto min-w-0 rounded-md"
			{height}
			{src}
			style:flex="0 1 calc(20rem * {width} / {height})"
			{width}
		/>
	{/each}
</div>
