<!-- @component Every tracked campaign as a square of its art, grouped by chapter, under a summary of the plays: lit once won, marked with the hardest difficulty won, ringed in gold once its best ending was reached, unless the profile hides best endings. A difficulty picker narrows it all to one tracked difficulty. When the profile hides campaign outcomes, a square lights once played and its endings go by number. -->
<script lang="ts">
	import { Dropdown, HoverTooltip } from '@5argon/arkham-life-ui';
	import {
		campaignOverview,
		overviewSummary,
		type OverviewTile
	} from '$lib/campaign/outcomes/campaign-overview';
	import {
		ENDING_KIND_ORDER,
		type CampaignEndings,
		type ClearGridRow,
		type WinLossRecord
	} from '$lib/campaign/outcomes/clear-status';
	import {
		ALL_CAMPAIGN_GROUPS,
		ALL_DIFFICULTIES,
		type CampaignGroup,
		type Difficulty
	} from '$lib/campaign/profile/profile-settings';
	import { slugForFamily } from '$lib/campaign/profile/profile-slugs';
	import { trackedTierList } from '$lib/campaign/records/tracking';
	import { difficultyLabel, tallyDetail } from '$lib/campaign/utils/difficulty';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import CampaignSquare from '$lib/components/campaign/CampaignSquare.svelte';
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
	import { campaignCodeForFamily } from '$lib/components/campaign/campaign-identity';
	import {
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		OutcomeFace,
		SectionLabel,
		UNREACHED,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import type { ProfileCampaign } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';
	import { outcomeLabel } from '$lib/campaign/outcomes/outcome-label';
	import { compareEndings } from '$lib/campaign/outcomes/ending-numbers';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';

	let {
		grid,
		winLoss,
		endings,
		campaigns,
		trackedDifficulties,
		pageFamilies,
		logOnly = false
	}: {
		grid: ClearGridRow[];
		winLoss: WinLossRecord[];
		endings: CampaignEndings[];
		/** Every listed campaign, for the summary. */
		campaigns: ProfileCampaign[];
		trackedDifficulties: Difficulty[];
		/** Families with a campaign page to link to. */
		pageFamilies: ReadonlySet<string>;
		/** Hides endings known only from the Extra tab. */
		logOnly?: boolean;
	} = $props();

	const profile = getProfileContext();
	/** Off, nothing says which ending is a win: tiles light by plays, endings go by number. */
	const outcomes = profileOutcomes();
	const tiers = $derived(
		ALL_DIFFICULTIES.filter((t) => trackedTierList(trackedDifficulties).includes(t))
	);

	let focus = $state<Difficulty | 'all'>('all');
	const focusTier = $derived(focus === 'all' ? null : focus);
	const tiles = $derived(campaignOverview(grid, winLoss, endings, tiers, focusTier));
	const summary = $derived(overviewSummary(campaigns, winLoss, tiers, focusTier));
	const groups = $derived(
		ALL_CAMPAIGN_GROUPS.map((group) => ({
			group,
			tiles: tiles.filter((t) => t.group === group)
		})).filter((g) => g.tiles.length)
	);
	const focusOptions = $derived([
		{ value: 'all' as const, label: m.home_overview_focus_all() },
		...tiers.map((t) => ({ value: t, label: difficultyLabel(t) }))
	]);

	const GROUP_LABEL: Record<CampaignGroup, () => string> = {
		chapterOne: m.home_overview_group_chapter_one,
		chapterOneReturnTo: m.home_overview_group_chapter_one_return_to,
		chapterTwo: m.home_overview_group_chapter_two
	};

	const tip = new HoverTipState();
	let hovered = $state<{ family: string; el: HTMLElement } | null>(null);
	const hoveredTile = $derived(
		hovered ? tiles.find((t) => t.family === hovered?.family) : undefined
	);

	const tally = (total: number, byDifficulty: Partial<Record<string, number>>) => ({
		total,
		byDifficulty: byDifficulty as Record<string, number>
	});
	/** Splits a count between the original and its combined Return-to box, once any Return-to play is
	 *  recorded and there is something to split. */
	const share = (tile: OverviewTile, all: number, returnTo: number) =>
		tile.returnTo?.plays && all
			? m.home_overview_return_to_share({ original: all - returnTo, returnTo })
			: '';
	function lines(tile: OverviewTile): string[] {
		const played = [
			tallyDetail(tally(tile.plays, tile.playsByDifficulty), m.home_overview_not_played, (times) =>
				m.home_overview_played({ times })
			),
			share(tile, tile.plays, tile.returnTo?.plays ?? 0)
		];
		if (!outcomes.campaign) return played.filter(Boolean);
		return [
			...played,
			tallyDetail(tally(tile.wins, tile.winsByDifficulty), m.home_overview_not_cleared, (times) =>
				m.home_overview_cleared({ times })
			),
			share(tile, tile.wins, tile.returnTo?.wins ?? 0),
			outcomes.best && tile.bestReached ? m.home_overview_best_reached() : ''
		].filter(Boolean);
	}
	/** A tile's endings in the order the profile lists them. */
	const tileEndings = (tile: OverviewTile) =>
		tile.endings.filter((x) => !(logOnly && x.nonLog)).sort(compareEndings(tile.family, outcomes));
	/** Plays by the kind of ending they reached, the best ones among the wins when they are hidden. */
	const levels = $derived(
		ENDING_KIND_ORDER.filter((kind) => outcomes.best || kind !== 'best').map((kind) => ({
			kind,
			count: summary.levels[kind] + (kind === 'win' && !outcomes.best ? summary.levels.best : 0)
		}))
	);

	const dates = profileDates();
	/** One date when both ends read the same, as they can with only months or years kept. */
	const span = $derived.by(() => {
		if (!dates.shown || summary.first === null) return '';
		const [first, latest] = [dates.text(summary.first), dates.text(summary.latest)];
		return first === latest ? first : `${first} – ${latest}`;
	});
</script>

{#if tiles.length}
	<div class="mb-4 flex flex-col-reverse gap-3 @lg:flex-row @lg:items-start @lg:justify-between">
		<dl
			class="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-sm text-black dark:text-white"
		>
			<dt class="text-primary-500 dark:text-primary-400 text-xs">{m.home_overview_started()}</dt>
			<dd class="text-black dark:text-white">
				<span class="font-semibold tabular-nums">{summary.started}</span>
				{#if span}<span class="text-primary-500 dark:text-primary-400 ml-1.5 text-xs">{span}</span
					>{/if}
			</dd>
			<!-- With one difficulty in view, the campaigns started count is already its count. -->
			{#if tiers.length > 1 && !focusTier}
				<dt class="text-primary-500 dark:text-primary-400 text-xs">
					{m.home_overview_difficulty()}
				</dt>
				<dd class="flex flex-wrap items-center gap-x-3 gap-y-1">
					{#each tiers as t (t)}
						<span
							role="img"
							aria-label={difficultyLabel(t)}
							class="flex cursor-default items-center gap-1"
							onmouseenter={(e) => tip.showText(difficultyLabel(t), e)}
							onmouseleave={tip.hide}
						>
							<DifficultyCoin difficulty={t} />
							<span class="tabular-nums">×{summary.byDifficulty[t] ?? 0}</span>
						</span>
					{/each}
				</dd>
			{/if}
			{#if outcomes.campaign}
				<dt class="text-primary-500 dark:text-primary-400 text-xs">{m.shared_outcomes()}</dt>
				<dd class="flex flex-wrap items-center gap-x-3 gap-y-1">
					{#each levels as { kind, count } (kind)}
						<span class="flex items-center gap-1 {count ? '' : UNREACHED}">
							<OutcomeFace {kind} label={outcomeLabel(kind)} reached={count > 0} size="text-base" />
							<span class="tabular-nums">×{count}</span>
						</span>
					{/each}
				</dd>
			{/if}
			{#if summary.byPlayers.length}
				<dt class="text-primary-500 dark:text-primary-400 text-xs">{m.home_overview_players()}</dt>
				<dd class="flex flex-wrap items-center gap-x-3 gap-y-1">
					{#each summary.byPlayers as p (`${p.players}|${p.multiHanded}`)}
						<span class="flex items-center gap-1 tabular-nums">
							{#if p.players === null}
								{m.home_overview_players_unknown()}
							{:else}
								<PlayerCount players={p.players} multiHanded={p.multiHanded} {tip} />
							{/if}
							<span>×{p.count}</span>
						</span>
					{/each}
				</dd>
			{/if}
		</dl>
		{#if tiers.length > 1}
			<div class="w-64 max-w-full shrink-0 @lg:ml-auto">
				<Dropdown label={m.home_overview_focus_label()} options={focusOptions} bind:value={focus} />
			</div>
		{/if}
	</div>

	<div class="space-y-4">
		{#each groups as { group, tiles: groupTiles } (group)}
			<section>
				<SectionLabel>{GROUP_LABEL[group]()}</SectionLabel>
				<ul class="grid grid-cols-4 gap-3 @md:grid-cols-6 @3xl:grid-cols-8">
					{#each groupTiles as tile (tile.family)}
						{@const code = campaignCodeForFamily(tile.family)}
						{@const href =
							profile && pageFamilies.has(tile.family)
								? `${profile.base}/campaigns/${slugForFamily(tile.family)}`
								: undefined}
						<li>
							<svelte:element
								this={href ? 'a' : 'div'}
								{href}
								role={href ? undefined : 'img'}
								aria-label={tile.name}
								class="block overflow-hidden rounded {outcomes.campaign &&
								outcomes.best &&
								tile.bestReached
									? 'ring-offset-primary-50 dark:ring-offset-primary-900 shadow-[0_0_10px] ring-2 shadow-amber-400/60 ring-amber-400 ring-offset-2'
									: 'ring-primary-500/70 dark:ring-primary-600 ring-1'}"
								onmouseenter={(e: MouseEvent) =>
									(hovered = { family: tile.family, el: e.currentTarget as HTMLElement })}
								onmouseleave={() => (hovered = null)}
							>
								<CampaignSquare
									campaignCode={code}
									dimmed={outcomes.campaign ? !tile.lit : !tile.plays}
								>
									{#if outcomes.campaign && tile.topTier}
										<span class="absolute top-1 right-1">
											<DifficultyCoin difficulty={tile.topTier} size="size-7" />
										</span>
									{/if}
								</CampaignSquare>
							</svelte:element>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>

	<HoverTip {tip} />
	<HoverTooltip visible={!!hoveredTile} referenceElement={hovered?.el}>
		{#if hoveredTile}
			<div class="w-72 max-w-[80vw] py-1 text-xs text-neutral-900 dark:text-neutral-100">
				<p class="flex items-center gap-1.5 font-semibold">
					<span class="min-w-0 truncate">{hoveredTile.name}</span>
					{#if focusTier}
						<DifficultyCoin difficulty={focusTier} size="size-4" />
						<span class="text-primary-500 dark:text-primary-400 shrink-0 font-normal"
							>{difficultyLabel(focusTier)}</span
						>
					{/if}
				</p>
				{#each lines(hoveredTile) as line, i (i)}
					<p class="text-neutral-600 dark:text-neutral-300">{line}</p>
				{/each}
				{#if hoveredTile.endings.length}
					<ul class="border-primary-200 dark:border-primary-700 mt-1.5 space-y-0.5 border-t pt-1.5">
						{#each tileEndings(hoveredTile) as e, i (i)}
							<li class="flex items-center gap-1.5 {e.count ? '' : UNREACHED}">
								<OutcomeFace
									kind={e.kind}
									label={e.text}
									reached={e.count > 0}
									size="text-sm"
									ending={{ campaignCode: hoveredTile.family, key: e.key }}
								/>
								<span class="min-w-0 flex-1 truncate">{capitalizeFirst(e.text)}</span>
								{#if e.count}<span class="tabular-nums">×{e.count}</span>{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</HoverTooltip>
{:else}
	<WidgetEmpty>{m.home_overview_empty()}</WidgetEmpty>
{/if}
