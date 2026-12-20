<script lang="ts">
	import {
		Button,
		ButtonGroup,
		FaIconType,
		MarginFull,
		MarginText,
		PageLead,
		SectionSeparator,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';

	const languages = [
		{ code: 'en', text: m.divider_language_english() },
		{ code: 'de', text: m.divider_language_german() },
		{ code: 'it', text: m.divider_language_italian() },
		{ code: 'ru', text: m.divider_language_russian() },
		{ code: 'es', text: m.divider_language_spanish() },
		{ code: 'fr', text: m.divider_language_french() },
		{ code: 'pt', text: m.divider_language_portuguese() },
		{ code: 'pl', text: m.divider_language_polish() },
		{ code: 'cs', text: m.divider_language_czech() },
		{ code: 'th', text: m.divider_language_thai() },
		{ code: 'hu', text: m.divider_language_hungarian() }
	];
</script>

<OpenGraph
	description={m.divider_download_description()}
	image="image/resource/divider.webp"
	title={m.divider_download_title()}
	url="/divider/download"
	canonical
/>

<MarginFull>
	<PageLead title={m.divider_download_title()} />
</MarginFull>

<MarginText>
	<TextParagraph>
		{m.divider_download_moving_to_drive()}
	</TextParagraph>

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.divider_go_to_google_drive()}
			onClick="https://drive.google.com/drive/folders/1WdXXcRYv4CfTCN_XUb29eX-e84oXxazp?usp=share_link"
		/>
	</ButtonGroup>

	<SectionSeparator title={m.divider_available_languages()} />

	<ul class="text-secondary-900 dark:text-secondary-100 my-4 px-(--page-text-inset)">
		{#each languages as l (l.code)}
			<li>{m.divider_language_folder({ language: l.text, code: l.code })}</li>
		{/each}
	</ul>
</MarginText>
