<!-- @component Every standalone scenario played, and every official one of a tracked product not played yet, as a square of its art, grouped by kind, under a summary of the plays: lit once won (once played, for one that cannot be won or when the profile hides scenario outcomes) and marked with the hardest difficulty won. -->
<script lang="ts">
	import { HoverTooltip } from '@5argon/arkham-life-ui';
	import type { EndingKind } from '$lib/campaign/outcomes/clear-status';
	import { outcomeLabel } from '$lib/campaign/outcomes/outcome-label';
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import type { StandaloneTile } from '$lib/campaign/outcomes/standalone-overview';
	import { ALL_DIFFICULTIES, type Difficulty } from '$lib/campaign/profile/profile-settings';
	import { trackedTierList } from '$lib/campaign/records/tracking';
	import type { StandaloneGroup } from '$lib/campaign/standalones/standalone-product';
	import { difficultyLabel, tallyDetail } from '$lib/campaign/utils/difficulty';
	import StandaloneSquare from '$lib/components/campaign/StandaloneSquare.svelte';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import {
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		OutcomeFace,
		SectionLabel,
		UNREACHED,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import StandaloneResolutionMark from './StandaloneResolutionMark.svelte';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { standaloneHref } from '$lib/components/profile/_framework/profile-nav';
	import {
		STANDALONE_GROUP_LABEL,
		resolutionFaces,
		verdictKind,
		type ResolutionFace
	} from './standalone-faces';

	let {
		tiles,
		trackedDifficulties,
		modeOnly = false
	}: {
		tiles: StandaloneTile[];
		trackedDifficulties: Difficulty[];
		/** Of Standalone Mode plays alone: a Scenario Pack links to the page of those. */
		modeOnly?: boolean;
	} = $props();

	const profile = getProfileContext();
	/** Every scenario listed has a page, played or not. */
	const href = (t: StandaloneTile): string | undefined =>
		profile
			? standaloneHref(profile.base, { catalogueCode: t.catalogue, scenario: t.scenario }, modeOnly)
			: undefined;

	const outcomes = profileOutcomes();
	const tiers = $derived(
		ALL_DIFFICULTIES.filter((t) => trackedTierList(trackedDifficulties).includes(t))
	);
	const played = $derived(tiles.flatMap((t) => (t.stat ? [t.stat] : [])));
	const groups = $derived(
		(Object.keys(STANDALONE_GROUP_LABEL) as StandaloneGroup[])
			.map((group) => ({ group, tiles: tiles.filter((t) => t.group === group) }))
			.filter((g) => g.tiles.length)
	);

	/** Plays by difficulty, and by what they count as. */
	const summary = $derived.by(() => {
		const byDifficulty: Partial<Record<string, number>> = {};
		const kinds: Record<EndingKind, number> = { best: 0, win: 0, special: 0, loss: 0 };
		let first: number | null = null;
		let latest: number | null = null;
		for (const s of played) {
			for (const [d, n] of Object.entries(s.plays.byDifficulty))
				byDifficulty[d] = (byDifficulty[d] ?? 0) + n;
			for (const h of s.history) {
				if (h.resolution) kinds[verdictKind(h.verdict)] += 1;
				if (h.date !== null) {
					first = first === null ? h.date : Math.min(first, h.date);
					latest = latest === null ? h.date : Math.max(latest, h.date);
				}
			}
		}
		return {
			plays: played.reduce((n, s) => n + s.plays.total, 0),
			byDifficulty,
			kinds,
			first,
			latest
		};
	});

	const dates = profileDates();
	const span = $derived.by(() => {
		if (!dates.shown || summary.first === null || summary.latest === null) return '';
		const [first, latest] = [dates.text(summary.first), dates.text(summary.latest)];
		return first === latest ? first : `${first} – ${latest}`;
	});

	/** The hardest tracked difficulty won. */
	const topTier = (s: StandaloneArchiveStat): Difficulty | null =>
		[...tiers].reverse().find((t) => (s.wins.byDifficulty[t] ?? 0) > 0) ?? null;
	const lit = (s: StandaloneArchiveStat | null): boolean =>
		!!s && (outcomes.campaign && !s.unwinnable ? s.won > 0 : s.plays.total > 0);

	const tip = new HoverTipState();
	let hovered = $state<{ key: string; el: HTMLElement } | null>(null);
	const hoveredTile = $derived(hovered ? tiles.find((t) => t.key === hovered?.key) : undefined);

	function lines(s: StandaloneArchiveStat | null): string[] {
		const out = [
			tallyDetail(s?.plays, m.home_overview_not_played, (times) =>
				m.home_overview_played({ times })
			)
		];
		if (s && outcomes.campaign && !s.unwinnable)
			out.push(
				tallyDetail(s.wins, m.standalones_overview_not_won, (times) =>
					m.standalones_overview_won({ times })
				)
			);
		return out;
	}
	const faces = (s: StandaloneArchiveStat): ResolutionFace[] =>
		resolutionFaces(s, outcomes.campaign);
</script>

{#if tiles.length}
	<dl
		class="mb-4 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-sm text-black dark:text-white"
	>
		<dt class="text-primary-500 dark:text-primary-400 text-xs">{m.standalones_overview_plays()}</dt>
		<dd>
			<span class="font-semibold tabular-nums">{summary.plays}</span>
			{#if span}<span class="text-primary-500 dark:text-primary-400 ml-1.5 text-xs">{span}</span
				>{/if}
		</dd>
		{#if tiers.length > 1}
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
				{#each ['win', 'special', 'loss'] as const as kind (kind)}
					<span class="flex items-center gap-1 {summary.kinds[kind] ? '' : UNREACHED}">
						<OutcomeFace
							{kind}
							label={outcomeLabel(kind)}
							reached={summary.kinds[kind] > 0}
							size="text-base"
						/>
						<span class="tabular-nums">×{summary.kinds[kind]}</span>
					</span>
				{/each}
			</dd>
		{/if}
	</dl>

	<div class="space-y-4">
		{#each groups as { group, tiles: groupTiles } (group)}
			<section>
				<SectionLabel>{STANDALONE_GROUP_LABEL[group]()}</SectionLabel>
				<ul class="grid grid-cols-4 gap-3 @md:grid-cols-6 @3xl:grid-cols-8">
					{#each groupTiles as tile (tile.key)}
						{@const top = tile.stat && outcomes.campaign ? topTier(tile.stat) : null}
						<li>
							<svelte:element
								this={href(tile) ? 'a' : 'div'}
								href={href(tile)}
								role={href(tile) ? undefined : 'img'}
								aria-label={tile.name}
								class="ring-primary-500/70 dark:ring-primary-600 block overflow-hidden rounded ring-1"
								onmouseenter={(e: MouseEvent) =>
									(hovered = { key: tile.key, el: e.currentTarget as HTMLElement })}
								onmouseleave={() => (hovered = null)}
							>
								<StandaloneSquare
									catalogue={tile.catalogue}
									scenario={tile.scenario}
									name={tile.name}
									dimmed={!lit(tile.stat)}
								>
									{#if top}
										<span class="absolute top-1 right-1">
											<DifficultyCoin difficulty={top} size="size-7" />
										</span>
									{/if}
								</StandaloneSquare>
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
				<p class="truncate font-semibold">{hoveredTile.name}</p>
				{#each lines(hoveredTile.stat) as line, i (i)}
					<p class="text-neutral-600 dark:text-neutral-300">{line}</p>
				{/each}
				{#if hoveredTile.stat}
					<ul class="border-primary-200 dark:border-primary-700 mt-1.5 space-y-0.5 border-t pt-1.5">
						{#each faces(hoveredTile.stat) as f (f.resolution)}
							<li class="flex items-center gap-1.5 {f.tally.total ? '' : UNREACHED}">
								<StandaloneResolutionMark
									resolution={f.resolution}
									kind={f.kind}
									label={f.label}
									reached={f.tally.total > 0}
									size="text-sm"
								/>
								<span class="min-w-0 flex-1 truncate">{f.label}</span>
								{#if f.tally.total}<span class="tabular-nums">×{f.tally.total}</span>{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</HoverTooltip>
{:else}
	<WidgetEmpty>{m.standalones_index_empty()}</WidgetEmpty>
{/if}
