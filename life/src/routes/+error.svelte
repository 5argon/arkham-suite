<!-- @component What any page shows when it can't: an address with no page, or an error while loading. -->
<script lang="ts">
	import { page } from '$app/state';
	import {
		BorderedContainer,
		Button,
		FaIconType,
		HelpParagraph,
		MarginFull
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	const notFound = $derived(page.status === 404);
	const title = $derived(notFound ? m.common_error_not_found_title() : m.common_error_title());
</script>

<svelte:head>
	<title>{m.common_page_title({ title })}</title>
</svelte:head>

<MarginFull>
	<BorderedContainer>
		<div class="flex flex-col items-center gap-3 p-8 text-center">
			<h1 class="text-primary-900 dark:text-primary-100 text-xl font-semibold">{title}</h1>
			<HelpParagraph>
				{notFound
					? m.common_error_not_found_description()
					: m.common_error_description({ status: page.status, message: page.error?.message ?? '' })}
			</HelpParagraph>
			<code class="text-primary-500 dark:text-primary-400 text-xs break-all"
				>{page.url.pathname}</code
			>
			<Button highlighted label={m.common_home()} icon={FaIconType.LeftSingle} onClick="/" />
		</div>
	</BorderedContainer>
</MarginFull>
