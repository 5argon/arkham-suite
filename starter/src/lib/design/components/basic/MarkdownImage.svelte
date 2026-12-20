<script lang="ts">
	interface Prop {
		raw: string;
		text: string;
	}
	const { raw, text }: Prop = $props();

	/** The address without the way from the markdown file to `static`, which only editors need. */
	const url = $derived.by(() => {
		const path = /!\[[^\]]*\]\((.*?)(?="|\))/.exec(raw)?.[1] ?? '';
		return path.slice(Math.max(0, path.indexOf('/image/documentation/')));
	});
</script>

<div>
	<img alt={text} src={url} />
</div>

<style>
	div {
		display: flex;
		justify-content: center;
	}

	img {
		max-width: min(600px, 100%);
		max-height: 400px;
		box-shadow: 1px 2px 3px 1px rgba(0, 0, 0, 0.2);
	}
</style>
