<!-- @component Campaign reward cards as full scans, unlocked ones lit and locked ones dimmed, each under its campaign's icon with the difficulties it was earned on and the date it was first earned. -->
<script lang="ts">
	import { ProductIcon } from '@5argon/arkham-icon';
	import type { Card } from '@5argon/arkham-kohaku';
	import type { RewardUnlock } from '$lib/campaign/rewards/rewards';
	import { slugForFamily } from '$lib/campaign/profile/profile-slugs';
	import type { DifficultyTier } from '$lib/campaign/profile/profile-settings';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import { cardByCode } from '$lib/card-data';
	import { campaignProduct } from '$lib/components/campaign/campaign-identity';
	import {
		CardScanWall,
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		ScenarioSetIcon
	} from '$lib/components/profile/_primitives';

	let { rewards }: { rewards: RewardUnlock[] } = $props();

	type Item = { card: Card; count: number; reward: RewardUnlock };
	const items = $derived(
		rewards.flatMap((r): Item[] => {
			const card = cardByCode(r.code);
			return card ? [{ card, count: r.earned.total, reward: r }] : [];
		})
	);

	const tip = new HoverTipState();
</script>

<CardScanWall {items} dimUnused width={150}>
	{#snippet badge(t)}
		{@const product =
			t.reward.catalogue === 'side' ? null : campaignProduct(slugForFamily(t.reward.catalogue))}
		<div class="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 text-xs">
			<span class="text-primary-600 dark:text-primary-300 flex text-base">
				{#if product}
					<ProductIcon {product} />
				{:else}
					<!-- A Scenario Pack's side story: its own encounter set icon. -->
					<ScenarioSetIcon scenarioId={t.reward.scenario} />
				{/if}
			</span>
			{#each t.reward.tiers as tier (tier.tier)}
				<DifficultyCoin tier={tier.tier as DifficultyTier} {tip} />
			{/each}
			{#if t.reward.firstDate != null}
				<span class="text-primary-500 tabular-nums">{formatFinishDate(t.reward.firstDate)}</span>
			{/if}
		</div>
	{/snippet}
</CardScanWall>
<HoverTip {tip} />
