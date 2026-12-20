<!-- @component Cards from a campaign's plays, newest first (the first 7, then a button opening them all, titled `title`), each with its play (campaign icon opening its log sheet, difficulty, finish date) and, for weakness draws, the pool trait and the bearer. -->
<script lang="ts">
	import { CardStrip } from '@5argon/arkham-life-ui';
	import { cardsByCode } from '$lib/card-data';
	import { scenarioMeta } from '$lib/campaign/utils/scenario-meta';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		CappedList,
		CardLineList,
		FinishDate,
		HoverTip,
		HoverTipState,
		PlayedIn
	} from '$lib/components/profile/_primitives';

	type Item = {
		code: string;
		finishDate: number | null;
		campaignId?: string | null;
		bearer?: string | null;
	};
	let {
		items,
		title,
		family = '',
		weaknessPool
	}: {
		items: Item[];
		/** The heading the list stands under, titling the modal of them all. */
		title: string;
		/** The campaign-data code `weaknessPool` is a scenario of. */
		family?: string;
		/** The scenario whose random-weakness trait pool the shown traits are narrowed to. */
		weaknessPool?: string;
	} = $props();

	const byCode = cardsByCode();
	const profile = getProfileContext();
	const campaigns = $derived(new Map((profile?.payload?.campaigns ?? []).map((c) => [c.id, c])));
	const tip = new HoverTipState();
	const pool = $derived(
		weaknessPool
			? (scenarioMeta(family, weaknessPool)?.choices?.find((c) => c.id === 'randomized_weakness')
					?.cardFilter?.traits ?? [])
			: []
	);
</script>

{#snippet list(shown: Item[])}
	<CardLineList items={shown} align="right">
		{#snippet trailing(it)}
			{@const bearer = it.bearer ? byCode.get(it.bearer) : undefined}
			{@const c = it.campaignId ? campaigns.get(it.campaignId) : undefined}
			{@const traits = (byCode.get(it.code)?.traits ?? []).filter((t) => pool.includes(t))}
			<span class="inline-flex items-center justify-end gap-2">
				{#if traits.length}
					<span class="text-primary-500 text-xs whitespace-nowrap">{traits.join(' · ')}</span>
				{/if}
				{#if c}
					<PlayedIn campaign={c} date={it.finishDate} {tip} />
				{:else}
					<FinishDate ms={it.finishDate} />
				{/if}
				{#if bearer}<CardStrip card={bearer} />{/if}
			</span>
		{/snippet}
	</CardLineList>
{/snippet}

<CappedList {items} limit={7} modalTitle={title} modalWidth="lg" {list} />
<HoverTip {tip} />
