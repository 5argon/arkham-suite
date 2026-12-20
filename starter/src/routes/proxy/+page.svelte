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
	import { m as stringMessages } from '@5argon/arkham-string';

	const asset = stringMessages.playerCardTypeAsset();
	const event = stringMessages.playerCardTypeEvent();
	const skill = stringMessages.playerCardTypeSkill();

	const frames = [
		{ name: 'asset', title: asset },
		{ name: 'event', title: event },
		{ name: 'skill', title: skill }
	];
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

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.proxy_pdf_icons_1_2_3({ asset, event, skill })}
			onClick="https://drive.google.com/file/d/1qZQc698Zk-RhKUaI1BacxRn-wD7gElup/view?usp=share_link"
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.proxy_pdf_icons_2_3_4({ asset, event, skill })}
			onClick="https://drive.google.com/file/d/19eSmTj95_KslffXGl5oZ5Sx0aTvqYdEV/view?usp=share_link"
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.proxy_pdf_icons_0({ asset, event, skill })}
			onClick="https://drive.google.com/file/d/1GqHV0KspaewCcEhp2_noX_vstXKoaHDW/view?usp=share_link"
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.proxy_pdf_icons_various({ skill })}
			onClick="https://drive.google.com/file/d/1D8sAcf83TADcIsJz8SMBlZy8HFgsW_1_/view?usp=share_link"
		/>
	</ButtonGroup>

	<TextParagraph>{m.proxy_individual_images()}</TextParagraph>

	{#each frames as { name, title } (name)}
		<SectionSeparator {title} />

		<div class="my-4 grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
			{#each [0, 1, 2, 3, 4] as icons (icons)}
				<img alt={title} src="/image/custom/proxy/{name}-{icons}.webp" />
			{/each}
		</div>
	{/each}
</MarginText>
