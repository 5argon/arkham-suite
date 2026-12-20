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
</script>

<OpenGraph
	description={m.tsk_map_description()}
	image="image/resource/tskworld.webp"
	title={m.tsk_map_title()}
	url="/tsk-map"
/>

<MarginFull>
	<PageLead title={m.tsk_map_title()} />
</MarginFull>

<MarginText>
	<TextParagraph>
		{m.tsk_map_intro_before_link()}
		<a href="https://hallofarkham.com/the-scarlet-keys/">Hall of Arkham</a
		>{m.tsk_map_intro_after_link()}
	</TextParagraph>

	<SectionSeparator title={m.tsk_map_clean_map()} />

	<TextParagraph>
		{m.tsk_map_clean_map_size_before_size()} <b>~30 MB</b>{m.tsk_map_download_size_after_size()}
	</TextParagraph>

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.tsk_map_english()}
			onClick="https://drive.google.com/file/d/1dOoGTeNISxV0KemPpvxNC7JwPCZ0oqvR/view?usp=share_link"
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.tsk_map_blank()}
			onClick="https://drive.google.com/file/d/1NUc_B99HWgL2ZyYTvu42iBw-oXdzwHfM/view?usp=share_link"
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.tsk_map_english_photocopier()}
			onClick="https://drive.google.com/file/d/1NVA-ldHz-uDGwPciwxL13VBahygCppFr/view?usp=share_link"
		/>
	</ButtonGroup>

	<TextParagraph>
		{m.tsk_map_2x_size_before_size()} <b>~70 MB</b>{m.tsk_map_download_size_after_size()}
	</TextParagraph>

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.tsk_map_english_2x()}
			onClick="https://drive.google.com/file/d/1IEPH31XIvYxA6AYQNUczCchBPRYrwYBt/view?usp=share_link"
		/>
	</ButtonGroup>

	<TextParagraph>
		{m.tsk_map_source_before_size()} <b>~37 MB</b>{m.tsk_map_download_size_after_size()}
	</TextParagraph>

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.tsk_map_source()}
			onClick="https://drive.google.com/file/d/16g_CcngnnAzdacgIFRBKxlRwPReN5UWv/view?usp=share_link"
		/>
	</ButtonGroup>
</MarginText>
