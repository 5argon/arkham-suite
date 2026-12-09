<!-- @component Every standalone play by year from its date, newest first, each with its investigators, difficulty and the face of its resolution (hovering names it); a side story says which campaign it was played inside. Only in that order when dates are stripped. On one scenario's page (`scenarioShown` off) the rows leave out its name and say Standalone Mode where no campaign hosted the play. -->
<script lang="ts">
	import { CardSquare } from '@5argon/arkham-life-ui';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { cardByCode } from '$lib/card-data';
	import type {
		StandaloneArchiveStat,
		StandalonePlay
	} from '$lib/campaign/outcomes/standalone-archives';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { resolutionText } from '$lib/campaign/standalones/resolution-text';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import StandaloneBadge from '$lib/components/campaign/StandaloneBadge.svelte';
	import {
		campaignCodeForFamily,
		campaignPaletteStyle
	} from '$lib/components/campaign/campaign-identity';
	import { standalonePaletteStyle } from '$lib/components/campaign/standalone-identity';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import {
		CappedList,
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		SectionLabel,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import StandaloneResolutionMark from './StandaloneResolutionMark.svelte';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { standaloneHref } from '$lib/components/profile/_framework/profile-nav';
	import { verdictKind } from './standalone-faces';

	let {
		stats,
		scenarioShown = true,
		modalTitle = m.widget_standalone_calendar()
	}: {
		stats: StandaloneArchiveStat[];
		/** Each row names its scenario; off on the scenario's own page. */
		scenarioShown?: boolean;
		modalTitle?: string;
	} = $props();

	const profile = getProfileContext();
	const href = (s: StandaloneArchiveStat): string | undefined =>
		profile ? standaloneHref(profile.base, s) : undefined;

	interface Entry {
		id: string;
		stat: StandaloneArchiveStat;
		play: StandalonePlay;
	}

	const dates = profileDates();
	const tip = new HoverTipState();

	/** Newest first; undated plays last. */
	const sorted = $derived(
		stats
			.flatMap((stat) =>
				stat.history.map((play, i): Entry => ({
					id: `${stat.catalogueCode}.${stat.scenario}.${i}`,
					stat,
					play
				}))
			)
			.sort((a, b) => (b.play.date ?? -Infinity) - (a.play.date ?? -Infinity))
	);

	const monthDay = (e: Entry): string =>
		e.play.date
			? new Date(e.play.date).toLocaleDateString(
					undefined,
					dates.detail === 'day' ? { month: 'short', day: 'numeric' } : { month: 'short' }
				)
			: '';

	/** Without dates to show, the dated plays are one group with no heading. */
	function byYear(entries: Entry[]): [string, Entry[]][] {
		const groups = new Map<string, Entry[]>();
		for (const e of entries) {
			const y = e.play.date
				? dates.shown
					? String(new Date(e.play.date).getFullYear())
					: ''
				: m.home_calendar_undated();
			groups.set(y, [...(groups.get(y) ?? []), e]);
		}
		return [...groups.entries()];
	}

	/** What the play's resolution wrote in the Campaign Log. */
	const playText = (s: StandaloneArchiveStat, p: StandalonePlay): string =>
		p.resolution
			? resolutionText(s.catalogueCode, s.scenario, p.resolution)
			: m.shared_outcome_none();
</script>

{#snippet timeline(entries: Entry[])}
	<div class="space-y-4">
		{#each byYear(entries) as [year, plays] (year)}
			<div>
				{#if year}<SectionLabel variant="heading">{year}</SectionLabel>{/if}
				<div
					class="border-primary-200 dark:border-primary-700 divide-primary-100 dark:divide-primary-800 divide-y rounded border"
				>
					{#each plays as e (e.id)}
						{@const style = standalonePaletteStyle(e.stat.catalogueCode, e.stat.scenario)}
						{@const host = e.play.hostFamily ? campaignCodeForFamily(e.play.hostFamily) : null}
						<div class="@container" {style}>
							<div
								class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 px-3 py-2 text-sm @md:flex-nowrap"
							>
								{#if scenarioShown}
									<div
										class="flex min-w-0 basis-full items-center gap-2.5 @md:order-2 @md:basis-auto"
									>
										<StandaloneBadge catalogue={e.stat.catalogueCode} scenario={e.stat.scenario} />
										<a
											href={href(e.stat)}
											class="min-w-0 font-semibold hover:underline @md:truncate {style
												? 'text-(--campaign-text-light) dark:text-(--campaign-text-dark)'
												: 'text-black dark:text-white'}">{e.stat.name}</a
										>
									</div>
								{/if}
								{#if dates.shown && dates.detail !== 'year'}
									<span
										class="text-primary-400 shrink-0 tabular-nums @md:order-1 @md:w-12 {scenarioShown
											? 'pl-8.5 @md:pl-0'
											: ''}">{monthDay(e)}</span
									>
								{/if}
								{#if host}
									{@const inside = m.standalones_plays_inside({
										campaign: getCampaignLog(e.play.hostFamily ?? '')?.db.name ?? host
									})}
									<span
										style={campaignPaletteStyle(host)}
										class="flex max-w-full min-w-0 items-center gap-1.5 text-xs @md:order-3 {dates.shown ||
										!scenarioShown
											? ''
											: 'pl-8.5 @md:pl-0'}"
									>
										<CampaignBadge campaignCode={host} size="sm" />
										{#if profile.logSheet.has(e.play.hostId)}
											<button
												type="button"
												class="cursor-pointer truncate font-semibold text-(--campaign-text-light) hover:underline dark:text-(--campaign-text-dark)"
												onclick={() =>
													e.play.hostId && profile.logSheet.open(e.play.hostId, host, null)}
												>{inside}</button
											>
										{:else}
											<span
												class="truncate font-semibold text-(--campaign-text-light) dark:text-(--campaign-text-dark)"
												>{inside}</span
											>
										{/if}
									</span>
								{:else if !scenarioShown}
									<span class="text-primary-500 text-xs @md:order-3"
										>{m.standalones_scope_mode()}</span
									>
								{/if}
								<div class="ml-auto flex shrink-0 items-center gap-2 @md:order-4">
									{#if e.play.investigators.length}
										<div class="flex gap-1">
											{#each e.play.investigators as code, i (i)}
												{@const card = cardByCode(code)}
												{#if card}<CardSquare {card} small />{/if}
											{/each}
										</div>
									{/if}
									<DifficultyCoin difficulty={e.play.difficulty as Difficulty} {tip} />
									<StandaloneResolutionMark
										resolution={e.play.resolution}
										kind={verdictKind(e.play.verdict)}
										label={playText(e.stat, e.play)}
									/>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
{/snippet}

{#if sorted.length}
	<CappedList items={sorted} {modalTitle} list={timeline} />
{:else}
	<WidgetEmpty
		>{scenarioShown ? m.standalones_index_empty() : m.standalones_plays_empty()}</WidgetEmpty
	>
{/if}

<HoverTip {tip} />
