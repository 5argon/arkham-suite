<script lang="ts">
	import {
		LinkList,
		MarginFull,
		MarginText,
		PageLead,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { Campaign } from '@5argon/arkham-kohaku';
	import { m as stringMessages, u as stringUtils } from '@5argon/arkham-string';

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
	<img
		alt={stringMessages.playerCardTypeAsset()}
		src="/image/custom/supply/supply-card-preview.jpg"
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

	<LinkList
		items={[
			{
				href: 'https://drive.google.com/drive/folders/1KSZYGBeN61XNlA-wV8rww6Kb_Qa_G3gP?usp=share_link',
				label: m.common_google_drive_link()
			}
		]}
	/>
</MarginText>
