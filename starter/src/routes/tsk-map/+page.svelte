<script lang="ts">
	import {
		InnerHeading,
		LinkList,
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

	<!-- <LinkList items={[
        { href: '/image/custom/tsk-map/tsk-map.png', label: 'English' },
        { href: '/image/custom/tsk-map/tsk-map-bw.png', label: 'English (Photocopier-friendly)' },
        { href: '/image/custom/tsk-map/tsk-map-blank.png', label: 'Blank' }
    ]} /> -->
	<LinkList items={[{ href: '', label: m.tsk_map_hosting_changing() }]} />

	<TextParagraph>
		{m.tsk_map_2x_size_before_size()} <b>~70 MB</b>{m.tsk_map_download_size_after_size()}
	</TextParagraph>

	<!-- <LinkList items={[
        { href: '/image/custom/tsk-map/tsk-map-2x.png', label: 'English 2x' }
    ]} /> -->
	<LinkList items={[{ href: '', label: m.tsk_map_hosting_changing() }]} />

	<SectionSeparator title={m.tsk_map_overlaid_map()} />

	<TextParagraph>{m.tsk_map_overlaid_map_intro()}</TextParagraph>

	<TextParagraph>
		{m.tsk_map_a3_plus()}
	</TextParagraph>

	<InnerHeading title={m.tsk_map_spoiler_free_dossier_map()} />

	<TextParagraph>
		{m.tsk_map_spoiler_free_dossier_map_intro()}
	</TextParagraph>

	<LinkList items={[{ href: '', label: m.tsk_map_coming_soon() }]} />

	<InnerHeading title={m.tsk_map_full_spoiler_map()} />

	<TextParagraph>
		{m.tsk_map_full_spoiler_intro_before_recommendation()}
		<b>{m.tsk_map_full_spoiler_intro_recommendation()}</b>
	</TextParagraph>

	<TextParagraph>
		{m.tsk_map_later_replays()}
	</TextParagraph>

	<TextParagraph>
		{m.tsk_map_surprise_not_desirable()}
	</TextParagraph>

	<TextParagraph>
		{m.tsk_map_full_spoiler_shows_before_link()}
		<a href="https://derbk.com/ancientevils/best-laid-plans-traveling-the-world/"
			><b>Best-Laid Plans: Traveling the World (https://derbk.com/ancientevils)</b></a
		>
	</TextParagraph>

	<TextParagraph>
		{m.tsk_map_circle_things()}
	</TextParagraph>

	<LinkList items={[{ href: '', label: m.tsk_map_coming_soon() }]} />
</MarginText>
