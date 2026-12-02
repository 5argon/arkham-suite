<!-- @component Where a deck was played, on one line: in a play group's profile the player's avatar, then the investigator's strip, the campaign's icon (hovering to its title), its difficulty's symbol and its date. -->
<script lang="ts">
	import { CardStrip } from '@5argon/arkham-life-ui';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { Campaign, convert, type CardCode, type Product } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import { slugForFamily } from '$lib/campaign/profile/profile-slugs';
	import { familyOf } from '$lib/campaign/records/campaign-family';
	import type { DifficultyTier } from '$lib/campaign/profile/profile-settings';
	import DifficultyCoin from './DifficultyCoin.svelte';
	import FinishDate from './FinishDate.svelte';
	import type { HoverTipState } from './hover-tip.svelte';
	import MemberAvatar from './MemberAvatar.svelte';

	let {
		investigator,
		campaign = null,
		date,
		member,
		tip
	}: {
		investigator: CardCode;
		campaign?: { code: string; title: string; difficulty: string } | null;
		date: number | null;
		/** Whose deck it was: an index into the profile subject's `members`. */
		member?: number;
		/** The widget's shared tooltip; render it once with `<HoverTip {tip} />`. */
		tip: HoverTipState;
	} = $props();

	const CAMPAIGNS = new Set<string>(Object.values(Campaign));
	/** The product whose icon stands for the campaign. */
	function campaignProduct(code: string): Product | null {
		const log = getCampaignLog(code);
		const slug = log ? slugForFamily(familyOf(log)) : null;
		if (!slug || !CAMPAIGNS.has(slug)) return null;
		return convert.campaignToProduct(slug as Campaign);
	}

	const inv = $derived(cardByCode(investigator));
	const product = $derived(campaign ? campaignProduct(campaign.code) : null);
</script>

<div class="flex w-max items-center gap-2">
	<MemberAvatar {member} {tip} />
	{#if inv}<span class="shrink-0"><CardStrip card={inv} /></span>{/if}
	{#if campaign && product}
		<span
			role="img"
			aria-label={campaign.title}
			class="text-primary-700 dark:text-primary-300 flex w-8 shrink-0 justify-center text-2xl leading-none"
			onmouseenter={(e) => tip.showText(campaign.title, e)}
			onmouseleave={tip.hide}
		>
			<ProductIcon {product} />
		</span>
	{/if}
	{#if campaign}
		<DifficultyCoin tier={campaign.difficulty as DifficultyTier} size="size-6" {tip} />
	{/if}
	{#if date != null}<FinishDate ms={date} />{/if}
</div>
