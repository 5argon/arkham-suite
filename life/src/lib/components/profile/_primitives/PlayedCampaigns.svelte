<!-- @component The campaigns some plays were, each as its campaign's icon: a hover names it and when it finished, and a press opens its log sheet when the profile has one. With `total` above how many are given, "..." follows them. -->
<script lang="ts">
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import { playTitle } from '$lib/database/record-names';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		campaignIds,
		total = campaignIds.length
	}: {
		campaignIds: readonly string[];
		/** How many campaigns there are in all, when only some are given. */
		total?: number;
	} = $props();

	const profile = getProfileContext();
	const dates = profileDates();
	const tip = new HoverTipState();
	const played = $derived(
		campaignIds.flatMap((id) => profile?.payload?.campaigns.find((c) => c.id === id) ?? [])
	);
</script>

<span class="flex flex-wrap items-center gap-1">
	{#each played as c (c.id)}
		{@const name = playTitle(c.title, c.campaignCode)}
		{@const when = dates.shown ? dates.text(c.finishDate) : ''}
		{#if profile?.logSheet.has(c.id)}
			<button
				type="button"
				class="flex cursor-pointer hover:brightness-125"
				aria-label={name}
				onmouseenter={(e) => tip.show(name, when, e)}
				onmouseleave={tip.hide}
				onclick={() => {
					tip.hide();
					void profile.logSheet.open(c.id, c.campaignCode, c.title);
				}}
			>
				<CampaignBadge campaignCode={c.campaignCode} size="sm" />
			</button>
		{:else}
			<span
				class="flex cursor-default"
				role="img"
				aria-label={name}
				onmouseenter={(e) => tip.show(name, when, e)}
				onmouseleave={tip.hide}
			>
				<CampaignBadge campaignCode={c.campaignCode} size="sm" />
			</span>
		{/if}
	{/each}
	{#if total > played.length}
		<span class="text-primary-400 px-0.5">...</span>
	{/if}
</span>
<HoverTip {tip} />
