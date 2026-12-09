<!-- @component Where a deck was played, on one line: in a play group's profile the player's avatar, then the investigator's strip when given one, the campaign's icon (hovering to the play's title, or the campaign's name when titles are stripped; pressing it opens the campaign's log sheet when the profile has one) and with `named` the play's title beside it, its difficulty's symbol (unless `showDifficulty` is off) and its date. -->
<script lang="ts">
	import { CardStrip } from '@5argon/arkham-life-ui';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { Campaign, convert, type CardCode, type Product } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import { slugForFamily } from '$lib/campaign/profile/profile-slugs';
	import { playTitle } from '$lib/database/record-names';
	import { familyOf } from '$lib/campaign/records/campaign-family';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import DifficultyCoin from './DifficultyCoin.svelte';
	import FinishDate from './FinishDate.svelte';
	import type { HoverTipState } from './hover-tip.svelte';
	import MemberAvatar from './MemberAvatar.svelte';
	import { getProfileContext } from '../_framework/profile-context';

	let {
		investigator = null,
		campaign = null,
		date,
		member,
		reserve = false,
		named = false,
		showDifficulty = true,
		tip
	}: {
		investigator?: CardCode | null;
		/** `id` (the campaign's) lets its icon open its log sheet. */
		campaign?: {
			id?: string | null;
			campaignCode: string;
			title: string | null;
			difficulty: string;
		} | null;
		date: number | null;
		/** Whose deck it was: an index into the profile subject's `members`. */
		member?: number;
		/** Without a campaign, keep the campaign's and difficulty's places empty, so the date lines up
		 *  with the rows that have them. */
		reserve?: boolean;
		/** The play's name after its campaign's icon, cut short when long; none when names are
		 *  stripped. */
		named?: boolean;
		/** Off where the row already says its difficulty (a scoreboard's rank). */
		showDifficulty?: boolean;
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

	const inv = $derived(investigator ? cardByCode(investigator) : undefined);
	const title = $derived(campaign ? playTitle(campaign.title, campaign.campaignCode) : '');
	const product = $derived(campaign ? campaignProduct(campaign.campaignCode) : null);
	const profile = getProfileContext();
	const sheet = $derived(!!campaign && !!profile?.logSheet.has(campaign.id));
	const name = $derived(named ? (campaign?.title ?? null) : null);
</script>

<div class="flex w-max items-center gap-2">
	<MemberAvatar {member} {tip} />
	{#if inv}<span class="shrink-0"><CardStrip card={inv} /></span>{/if}
	{#if campaign && product && sheet}
		<button
			type="button"
			aria-label={title}
			class="text-primary-700 dark:text-primary-300 hover:text-secondary-600 dark:hover:text-secondary-300 flex min-w-8 cursor-pointer items-center justify-center gap-1.5 text-2xl leading-none {name
				? 'min-w-0'
				: 'shrink-0'}"
			onmouseenter={(e) => tip.showText(title, e)}
			onmouseleave={tip.hide}
			onclick={() => {
				tip.hide();
				if (campaign.id)
					void profile.logSheet.open(campaign.id, campaign.campaignCode, campaign.title);
			}}
		>
			<ProductIcon {product} />
			{#if name}<span class="max-w-28 truncate text-sm sm:max-w-48">{name}</span>{/if}
		</button>
	{:else if campaign && product}
		<span
			role="img"
			aria-label={title}
			class="text-primary-700 dark:text-primary-300 flex min-w-8 items-center justify-center gap-1.5 text-2xl leading-none {name
				? 'min-w-0'
				: 'shrink-0'}"
			onmouseenter={(e) => tip.showText(title, e)}
			onmouseleave={tip.hide}
		>
			<ProductIcon {product} />
			{#if name}<span class="max-w-28 truncate text-sm sm:max-w-48">{name}</span>{/if}
		</span>
	{/if}
	{#if campaign}
		{#if showDifficulty}
			<DifficultyCoin difficulty={campaign.difficulty as Difficulty} size="size-6" {tip} />
		{/if}
	{:else if reserve}
		<span class="w-8 shrink-0" aria-hidden="true"></span>
		<span class="size-6 shrink-0" aria-hidden="true"></span>
	{/if}
	{#if date != null}<FinishDate ms={date} />{/if}
</div>
