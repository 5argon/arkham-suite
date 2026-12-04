<!-- @component One side of an investigator card as a scan, opening it large. -->
<script lang="ts">
	let {
		src,
		alt,
		dim = false,
		onclick
	}: {
		src: string;
		alt: string;
		/** Greyed out: never played. */
		dim?: boolean;
		onclick: () => void;
	} = $props();
</script>

<button
	type="button"
	aria-haspopup="dialog"
	{onclick}
	class="block w-full cursor-zoom-in hover:brightness-110"
>
	<img
		{src}
		{alt}
		loading="lazy"
		class="aspect-[7/5] w-full rounded-lg object-cover shadow {dim ? 'opacity-40 grayscale' : ''}"
	/>
</button>
