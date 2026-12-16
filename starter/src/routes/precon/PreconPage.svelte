<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		slug: string;
	}

	const { slug }: Props = $props();
</script>

<div class="mx-auto max-w-4xl px-4 py-6">
	<p>{m.precon_page_for({ slug })}</p>
	<!-- Article content will go here -->
</div>
