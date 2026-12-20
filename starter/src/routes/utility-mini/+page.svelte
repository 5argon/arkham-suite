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

	import UtilityTableOfContents from './UtilityTableOfContents.svelte';
</script>

<OpenGraph
	description={m.resource_utility_mini_card_description()}
	image="image/resource/utility.webp"
	title={m.resource_utility_mini_card_title()}
	url="/utility-mini"
/>

<MarginFull>
	<PageLead title={m.resource_utility_mini_card_title()} />
</MarginFull>

<MarginText>
	<TextParagraph>
		{m.utility_mini_intro_states()}
	</TextParagraph>

	<TextParagraph>
		{m.utility_mini_intro_lacking()}
	</TextParagraph>

	<TextParagraph>
		{m.utility_mini_download_before_warning()} <b>{m.utility_mini_download_warning()}</b>
	</TextParagraph>

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.common_google_drive_link()}
			onClick="https://drive.google.com/drive/folders/1zP98t0MMVMpZaGcyizmKmR7wpFtQaj-t?usp=share_link"
		/>
	</ButtonGroup>

	<TextParagraph>
		{m.utility_mini_inside_folders()}
	</TextParagraph>

	<TextParagraph>
		{m.utility_mini_mpc_zip({ file: '_mpc.zip' })}
	</TextParagraph>

	<SectionSeparator title={m.utility_mini_table_of_contents()} />

	<TextParagraph>
		{m.utility_mini_preview_lowered()}
	</TextParagraph>

	<UtilityTableOfContents />
</MarginText>
