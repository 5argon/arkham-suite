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
	import OpeningPictures from '$lib/components/OpeningPictures.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import ErrataVersionFoldout from './ErrataVersionFoldout.svelte';

	const { data } = $props();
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
	<OpeningPictures
		alt={m.errata_title()}
		pictures={[
			{ src: '/image/custom/errata/patch-1.webp', width: 1000, height: 606 },
			{ src: '/image/custom/errata/patch-2.webp', width: 1000, height: 571 }
		]}
	/>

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

	<ButtonGroup align="start">
		<Button
			icon={FaIconType.ExternalLink}
			label={m.common_google_drive_link()}
			onClick="https://drive.google.com/drive/folders/1F8-_jYU7ShWN0PphUSBewUXQVtdzYIaz?usp=share_link"
		/>
	</ButtonGroup>

	<SectionSeparator title={m.errata_by_version()} />

	{#each data.versions as version (version.citation)}
		<ErrataVersionFoldout {version} />
	{/each}
</MarginText>
