<script lang="ts">
	import {
		Button,
		ButtonGroup,
		FaIconType,
		MarginFull,
		MarginText,
		PageLead,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import OpeningPictures from '$lib/components/OpeningPictures.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { Campaign } from '@5argon/arkham-kohaku';
	import { u as stringUtils } from '@5argon/arkham-string';

	const campaign = stringUtils.campaignName(Campaign.TheForgottenAge);
</script>

<OpenGraph
	description={m.supply_description({ campaign })}
	image="image/resource/supply.webp"
	title={m.supply_title()}
	url="/supply"
/>

<MarginFull>
	<PageLead title={m.supply_title()} />
</MarginFull>

<MarginText>
	<OpeningPictures
		alt={m.supply_title()}
		pictures={[{ src: '/image/custom/supply/supply-card-preview.webp', width: 2048, height: 1536 }]}
	/>

	<TextParagraph>
		{m.supply_shop_scene({ campaign })}
	</TextParagraph>

	<TextParagraph>
		{m.supply_card_frame()}
	</TextParagraph>

	<TextParagraph>
		{m.supply_card_back()}
	</TextParagraph>

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.common_google_drive_link()}
			onClick="https://drive.google.com/drive/folders/1KSZYGBeN61XNlA-wV8rww6Kb_Qa_G3gP?usp=share_link"
		/>
	</ButtonGroup>
</MarginText>
