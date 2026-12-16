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
	import { m as stringMessages } from '@5argon/arkham-string';
</script>

<OpenGraph
	description={m.resource_errata_patch_cards_description()}
	image="image/resource/errata.webp"
	title={m.errata_title()}
	url="/errata"
/>

<MarginFull>
	<PageLead title={m.errata_title()} />
</MarginFull>

<MarginText>
	<img alt={stringMessages.playerCardTypeAsset()} src="/image/custom/errata/patch-1.jpg" />

	<img alt={stringMessages.playerCardTypeAsset()} src="/image/custom/errata/patch-2.jpg" />

	<TextParagraph>
		{m.errata_patch_intro()}
	</TextParagraph>

	<TextParagraph>
		{m.errata_check_version()}
	</TextParagraph>

	<TextParagraph>
		{m.errata_orientation()}
	</TextParagraph>

	<TextParagraph>
		<b>{m.errata_new()}</b>
		{m.errata_mpc_before_link()}
		<a href="https://mpc.north101.co.uk/projects/" target="_blank">Inexorable Fate</a>
		{m.errata_mpc_between_links()}
		<a href="http://makeplayingcards.com/" target="_blank">MPC (Make Playing Cards)</a>
		{m.errata_mpc_after_link()}
	</TextParagraph>

	<LinkList
		items={[
			{
				href: 'https://drive.google.com/drive/folders/1F8-_jYU7ShWN0PphUSBewUXQVtdzYIaz?usp=share_link',
				label: m.common_google_drive_link()
			}
		]}
	/>
</MarginText>
