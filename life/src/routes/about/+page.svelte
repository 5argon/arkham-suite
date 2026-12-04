<script lang="ts">
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
</script>

<svelte:head>
	<title>{m.about_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<PageLead title={m.common_arkham_life()} description={m.about_description()} />
</MarginFull>
