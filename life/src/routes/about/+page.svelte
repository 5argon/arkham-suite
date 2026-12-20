<script lang="ts">
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import Doc from '$lib/docs/Doc.svelte';
</script>

<svelte:head>
	<title>{m.about_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<PageLead title={m.about_title()} />

	<!-- The page's words live in src/lib/docs/about/<locale>.md. -->
	<div class="mx-auto max-w-2xl">
		<Doc path="about" />
	</div>
</MarginFull>
