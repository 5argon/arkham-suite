<!-- @component Every standalone scenario played, and every official one of a tracked product not played yet, as a square of its art, grouped by kind, under a summary of the plays: lit once won (once played, for one that cannot be won or when the profile hides scenario outcomes) and marked with the hardest difficulty won. A difficulty picker narrows it all to one tracked difficulty, leaving out the scenarios that can't be played at it. -->
<script lang="ts">
	import { playersInPlay } from '$lib/database/document';
	import { Dropdown, HoverTooltip } from '@5argon/arkham-life-ui';
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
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
		trackedDifficulties
	}: {
		tiles: StandaloneTile[];
		trackedDifficulties: Difficulty[];
	} = $props();

	const profile = getProfileContext();
	/** Every scenario listed has a page, played or not. */
	const href = (t: StandaloneTile): string | undefined =>
		profile ? standaloneHref(profile.base, { scenario: t.scenario }) : undefined;

	const outcomes = profileOutcomes();
	const tiers = $derived(
		ALL_DIFFICULTIES.filter((t) => trackedTierList(trackedDifficulties).includes(t))
	);
	let focus = $state<Difficulty | 'all'>('all');
	const focusTier = $derived(focus === 'all' ? null : focus);
	const shown = $derived(
		focusTier ? tiles.filter((t) => t.difficulties.includes(focusTier)) : tiles
	);
	const played = $derived(shown.flatMap((t) => (t.stat ? [t.stat] : [])));
	const focusOptions = $derived([
		{ value: 'all' as const, label: m.home_overview_focus_all() },
		...tiers.map((t) => ({ value: t, label: difficultyLabel(t) }))
	]);
	/** A tally's count at the difficulty in view. */
	const atFocus = (t: { total: number; byDifficulty: Record<string, number> }): number =>
		focusTier ? (t.byDifficulty[focusTier] ?? 0) : t.total;
	const groups = $derived(
		(Object.keys(STANDALONE_GROUP_LABEL) as StandaloneGroup[])
			.map((group) => ({ group, tiles: shown.filter((t) => t.group === group) }))
			.filter((g) => g.tiles.length)
	);

	/** Plays by difficulty, by what they count as and by how many played, at the difficulty in view. */
	const summary = $derived.by(() => {
		const byDifficulty: Partial<Record<string, number>> = {};
		const kinds: Record<EndingKind, number> = { best: 0, win: 0, special: 0, loss: 0 };
		const players = new Map<
			string,
			{ players: number | null; multiHanded: boolean; count: number }
		>();
		let plays = 0;
		let first: number | null = null;
		let latest: number | null = null;
		for (const s of played)
			for (const h of s.history) {
				if (focusTier && h.difficulty !== focusTier) continue;
				plays += 1;
				byDifficulty[h.difficulty] = (byDifficulty[h.difficulty] ?? 0) + 1;
				if (h.resolution) kinds[verdictKind(h.verdict)] += 1;
				// A multi-handed solo with numbered hands counts as one player per hand.
				const multiHanded = h.multiHanded === true && !h.hands;
				const count = playersInPlay(h.players, h.hands);
				const key = `${count}|${multiHanded}`;
				const entry = players.get(key) ?? { players: count, multiHanded, count: 0 };
				entry.count += 1;
				players.set(key, entry);
				if (h.date !== null) {
					first = first === null ? h.date : Math.min(first, h.date);
					latest = latest === null ? h.date : Math.max(latest, h.date);
				}
			}
		return {
			plays,
			byDifficulty,
			kinds,
			byPlayers: [...players.values()].sort(
				(a, b) =>
					(a.players ?? Infinity) - (b.players ?? Infinity) ||
					Number(a.multiHanded) - Number(b.multiHanded)
			),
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

	/** The hardest tracked difficulty won, or the one in view once won. */
	const topTier = (s: StandaloneArchiveStat): Difficulty | null =>
		[...(focusTier ? [focusTier] : tiers)]
			.reverse()
			.find((t) => (s.wins.byDifficulty[t] ?? 0) > 0) ?? null;
	const lit = (s: StandaloneArchiveStat | null): boolean =>
		!!s && (outcomes.campaign && !s.unwinnable ? atFocus(s.wins) > 0 : atFocus(s.plays) > 0);

	const tip = new HoverTipState();
	let hovered = $state<{ key: string; el: HTMLElement } | null>(null);
	const hoveredTile = $derived(hovered ? tiles.find((t) => t.key === hovered?.key) : undefined);

	/** A tally narrowed to the difficulty in view. */
	const inView = (t: { total: number; byDifficulty: Record<string, number> } | undefined) =>
		t && focusTier
			? {
					total: t.byDifficulty[focusTier] ?? 0,
					byDifficulty: { [focusTier]: t.byDifficulty[focusTier] ?? 0 }
				}
			: t;
	function lines(s: StandaloneArchiveStat | null): string[] {
		const out = [
			tallyDetail(inView(s?.plays), m.home_overview_not_played, (times) =>
				m.home_overview_played({ times })
			)
		];
		if (s && outcomes.campaign && !s.unwinnable)
			out.push(
				tallyDetail(inView(s.wins), m.standalones_overview_not_won, (times) =>
					m.standalones_overview_won({ times })
				)
			);
		return out;
	}
	const faces = (s: StandaloneArchiveStat): ResolutionFace[] =>
		resolutionFaces(s, outcomes.campaign);
</script>

{#if tiles.length}
	<div class="mb-4 flex flex-col-reverse gap-3 @lg:flex-row @lg:items-start @lg:justify-between">
		<dl
			class="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-sm text-black dark:text-white"
		>
			<dt class="text-primary-500 dark:text-primary-400 text-xs">
				{m.standalones_overview_plays()}
			</dt>
			<dd>
				<span class="font-semibold tabular-nums">{summary.plays}</span>
				{#if span}<span class="text-primary-500 dark:text-primary-400 ml-1.5 text-xs">{span}</span
					>{/if}
			</dd>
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
				<p class="flex items-center gap-1.5 font-semibold">
					<span class="min-w-0 truncate">{hoveredTile.name}</span>
					{#if focusTier}
						<DifficultyCoin difficulty={focusTier} size="size-4" />
						<span class="text-primary-500 dark:text-primary-400 shrink-0 font-normal"
							>{difficultyLabel(focusTier)}</span
						>
					{/if}
				</p>
				{#each lines(hoveredTile.stat) as line, i (i)}
					<p class="text-neutral-600 dark:text-neutral-300">{line}</p>
				{/each}
				{#if hoveredTile.stat}
					<ul class="border-primary-200 dark:border-primary-700 mt-1.5 space-y-0.5 border-t pt-1.5">
						{#each faces(hoveredTile.stat) as f (f.resolution)}
							{@const n = atFocus(f.tally)}
							<li class="flex items-center gap-1.5 {n ? '' : UNREACHED}">
								<StandaloneResolutionMark
									resolution={f.resolution}
									kind={f.kind}
									label={f.label}
									reached={n > 0}
									size="text-sm"
								/>
								<span class="min-w-0 flex-1 truncate">{f.label}</span>
								{#if n}<span class="tabular-nums">×{n}</span>{/if}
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
