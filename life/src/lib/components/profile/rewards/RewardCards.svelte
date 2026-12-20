<!-- @component Campaign reward cards as full scans, unlocked ones lit and locked ones dimmed, each under its campaign's icon (hovering to the campaign's name) with the difficulties it was earned on and the date it was first earned. -->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { ProductIcon } from '@5argon/arkham-icon';
	import type { Card } from '@5argon/arkham-kohaku';
	import type { RewardUnlock } from '$lib/campaign/rewards/rewards';
	import { slugForFamily } from '$lib/campaign/profile/profile-slugs';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import { cardByCode } from '$lib/card-data';
	import { campaignProduct } from '$lib/components/campaign/campaign-identity';
	import { familyName, scenarioTitle } from '$lib/database/record-names';
	import {
		CardScanWall,
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		ScenarioSetIcon
	} from '$lib/components/profile/_primitives';

	let { rewards }: { rewards: RewardUnlock[] } = $props();

	const dates = profileDates();

	type Item = { card: Card; count: number; reward: RewardUnlock };
	const items = $derived(
		rewards.flatMap((r): Item[] => {
			const card = cardByCode(r.code);
			return card ? [{ card, count: r.earned.total, reward: r }] : [];
		})
	);

	/** The campaign that grants a reward, or for a Scenario Pack's, its scenario. */
	const sourceName = (r: RewardUnlock): string =>
		r.catalogue === 'side'
			? scenarioTitle(getCampaignLog(r.catalogue), r.scenario)
			: familyName(r.catalogue);

	const tip = new HoverTipState();
</script>

<CardScanWall {items} dimUnused width={150}>
	{#snippet badge(t)}
		{@const product =
			t.reward.catalogue === 'side' ? null : campaignProduct(slugForFamily(t.reward.catalogue))}
		<div class="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 text-xs">
			<span
				role="img"
				aria-label={sourceName(t.reward)}
				class="text-primary-600 dark:text-primary-300 flex text-base"
				onmouseenter={(e) => tip.showText(sourceName(t.reward), e)}
				onmouseleave={tip.hide}
			>
				{#if product}
					<ProductIcon {product} />
				{:else}
					<!-- A Scenario Pack's side story: its own encounter set icon. -->
					<ScenarioSetIcon scenarioId={t.reward.scenario} />
				{/if}
			</span>
			{#each t.reward.difficulties as d (d.difficulty)}
				<DifficultyCoin difficulty={d.difficulty as Difficulty} {tip} />
			{/each}
			{#if dates.shown && t.reward.firstDate != null}
				<span class="text-primary-500 tabular-nums">{dates.text(t.reward.firstDate)}</span>
			{/if}
		</div>
	{/snippet}
</CardScanWall>
<HoverTip {tip} />
