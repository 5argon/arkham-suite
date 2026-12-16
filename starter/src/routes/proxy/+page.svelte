<script lang="ts">
	import {
		LinkList,
		MarginFull,
		MarginText,
		PageLead,
		SectionSeparator,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { m as stringMessages } from '@5argon/arkham-string';

	const asset = stringMessages.playerCardTypeAsset();
	const event = stringMessages.playerCardTypeEvent();
	const skill = stringMessages.playerCardTypeSkill();
</script>

<OpenGraph
	description={m.resource_proxy_template_description()}
	image="image/resource/proxy.webp"
	title={m.proxy_title()}
	url="/proxy"
/>

<MarginFull>
	<PageLead title={m.proxy_title()} />
</MarginFull>

<MarginText>
	<TextParagraph>
		{m.proxy_intro_frames()}
	</TextParagraph>

	<TextParagraph>
		{m.proxy_intro_photocopy()}
	</TextParagraph>

	<TextParagraph>
		{m.proxy_purpose_before_bold()} <b>{m.proxy_purpose_bold()}</b>
		{m.proxy_purpose_after_bold()}
	</TextParagraph>

	<SectionSeparator title={m.proxy_premade_a4_pdf()} />

	<TextParagraph>
		{m.proxy_sizing()}
	</TextParagraph>

	<LinkList
		items={[
			{
				href: '/image/custom/proxy/ahlcg-proxy-a4-1.pdf',
				label: m.proxy_pdf_icons_1_2_3({ asset, event, skill })
			},
			{
				href: '/image/custom/proxy/ahlcg-proxy-a4-2.pdf',
				label: m.proxy_pdf_icons_2_3_4({ asset, event, skill })
			},
			{
				href: '/image/custom/proxy/ahlcg-proxy-a4-3.pdf',
				label: m.proxy_pdf_icons_0({ asset, event, skill })
			},
			{
				href: '/image/custom/proxy/ahlcg-proxy-a4-4.pdf',
				label: m.proxy_pdf_icons_various({ skill })
			}
		]}
	/>

	<TextParagraph>{m.proxy_individual_images()}</TextParagraph>

	<SectionSeparator title={asset} />

	<div>
		<img alt={asset} src="/image/custom/proxy/asset-0.png" />
		<img alt={asset} src="/image/custom/proxy/asset-1.png" />
		<img alt={asset} src="/image/custom/proxy/asset-2.png" />
		<img alt={asset} src="/image/custom/proxy/asset-3.png" />
		<img alt={asset} src="/image/custom/proxy/asset-4.png" />
	</div>

	<SectionSeparator title={event} />

	<div>
		<img alt={event} src="/image/custom/proxy/event-0.png" />
		<img alt={event} src="/image/custom/proxy/event-1.png" />
		<img alt={event} src="/image/custom/proxy/event-2.png" />
		<img alt={event} src="/image/custom/proxy/event-3.png" />
		<img alt={event} src="/image/custom/proxy/event-4.png" />
	</div>

	<SectionSeparator title={skill} />

	<div>
		<img alt={skill} src="/image/custom/proxy/skill-0.png" />
		<img alt={skill} src="/image/custom/proxy/skill-1.png" />
		<img alt={skill} src="/image/custom/proxy/skill-2.png" />
		<img alt={skill} src="/image/custom/proxy/skill-3.png" />
		<img alt={skill} src="/image/custom/proxy/skill-4.png" />
	</div>
</MarginText>
