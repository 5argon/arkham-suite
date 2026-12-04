<!--
@component
The campaigns to pick from: a grid of art buttons per chapter, and "Unspecified" above them.
`onSelect` fires on the click.
-->
<script lang="ts">
	import { Button, FaIconType, GraphicButton, SectionSeparator } from '@5argon/arkham-life-ui';
	import {
		type Campaign,
		chapterOneCampaigns,
		chapterOneReturnToCampaigns,
		chapterTwoSmallCampaigns,
		color,
		convert
	} from '@5argon/arkham-kohaku';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { u } from '@5argon/arkham-string';
	import * as m from '$lib/paraglide/messages.js';
	import { campaignArtUrl } from '$lib/components/campaign/campaign-identity';

	interface Props {
		/** The highlighted campaign; `null` highlights "Unspecified". */
		selected?: Campaign | null;
		onSelect: (campaign: Campaign | null) => void;
		/** Offer "Unspecified" (campaign creation); off for the standalone picker. */
		showUnspecified?: boolean;
	}

	const { selected, onSelect, showUnspecified = true }: Props = $props();

	const sections = [
		{ title: m.archive_chapter_one(), campaigns: chapterOneCampaigns },
		{ title: m.archive_chapter_one_return(), campaigns: chapterOneReturnToCampaigns },
		{ title: m.archive_chapter_two(), campaigns: chapterTwoSmallCampaigns }
	];
</script>

<div>
	{#if showUnspecified}
		<div class="mb-4">
			<Button
				label={m.archive_campaign_unspecified()}
				icon={FaIconType.NoticeInfo}
				highlighted={selected === null}
				onClick={() => onSelect(null)}
			/>
		</div>
	{/if}

	{#each sections as section (section.title)}
		<SectionSeparator title={section.title} />
		<div class="my-2 flex flex-wrap justify-center gap-1">
			{#each section.campaigns as campaign (campaign)}
				{@const product = convert.campaignToProduct(campaign)}
				<GraphicButton
					text={u.campaignName(campaign)}
					graphic={campaignArtUrl(campaign)}
					accentColor={color.getColor(color.productToColors(product), 950, false)}
					small
					active={selected === campaign ? true : undefined}
					onClick={() => onSelect(campaign)}
				>
					<ProductIcon {product} />
				</GraphicButton>
			{/each}
		</div>
	{/each}
</div>
