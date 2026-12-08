<!-- @component Campaign plays by year from their finish (or start) dates, newest first, each with its investigators, difficulty and the face of the ending it counts under (hovering names it), and a button that opens it on its campaign log sheet when the profile compiled one; only in that order when dates are stripped. Each play shows its day, or its month when the profile keeps only months, and nothing beside its year heading when it keeps only years. A play without a title is named by its campaign alone. -->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { CardSquare, FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import type { LogSheet, SlotValue } from '$lib/campaign/log-sheet/types';
	import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
	import CampaignLogModal from '$lib/components/campaign/log-sheet/CampaignLogModal.svelte';
	import { openLogSheets } from '$lib/components/campaign/log-sheet/open-sheets';
	import { cardByCode } from '$lib/card-data';
	import * as m from '$lib/paraglide/messages.js';
	import { endingText, syntheticEndingText } from '$lib/campaign/outcomes/clear-status';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import { campaignName, playTitle } from '$lib/database/record-names';
	import type { CalendarEntry } from '$lib/profile/profile-types';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import {
		CappedList,
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		OutcomeFace,
		SectionLabel,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { campaignPaletteStyle } from '$lib/components/campaign/campaign-identity';

	let {
		calendar,
		logSheets = {}
	}: {
		calendar: CalendarEntry[];
		/** Each campaign written on its log sheet, by campaign id; empty when the profile shows none. */
		logSheets?: Record<string, Record<string, SlotValue>>;
	} = $props();

	/** The play whose log sheet is open, and its pages once loaded. */
	let viewing = $state<{ title: string; values: Map<string, SlotValue> } | null>(null);
	let sheets = $state<LogSheet[] | null>(null);
	async function openLog(e: CalendarEntry) {
		const log = loadCampaignLog(e.campaignCode);
		const values = logSheets[e.campaignId];
		if (!log || !values) return;
		sheets = null;
		viewing = {
			title: m.archive_log_sheet_title({ campaign: playTitle(e.title, e.campaignCode) }),
			values: new Map(Object.entries(values))
		};
		sheets = await openLogSheets(log);
	}

	const dates = profileDates();
	const tip = new HoverTipState();

	/** What a play's date adds to its year heading. */
	const monthDay = (e: CalendarEntry): string =>
		e.date
			? new Date(e.date).toLocaleDateString(
					undefined,
					dates.detail === 'day' ? { month: 'short', day: 'numeric' } : { month: 'short' }
				)
			: '';

	/** Newest first; undated plays last. */
	const sorted = $derived(
		[...calendar].sort((a, b) => (b.date ?? -Infinity) - (a.date ?? -Infinity))
	);

	/** Without dates to show, the dated plays are one group with no heading. */
	function byYear(entries: CalendarEntry[]): [string, CalendarEntry[]][] {
		const groups = new Map<string, CalendarEntry[]>();
		for (const e of entries) {
			const year = (ms: number) => (dates.shown ? String(new Date(ms).getFullYear()) : '');
			const y = e.date ? year(e.date) : m.home_calendar_undated();
			groups.set(y, [...(groups.get(y) ?? []), e]);
		}
		return [...groups.entries()];
	}

	/** The ending as the campaign log words it. */
	function endingLabel(e: CalendarEntry): string {
		if (!e.ending) return m.shared_outcome_none();
		const log = getCampaignLog(e.campaignCode);
		return capitalizeFirst(
			syntheticEndingText(e.ending.key) ?? (log ? endingText(log, e.ending.key) : e.ending.key)
		);
	}
</script>

{#snippet timeline(entries: CalendarEntry[])}
	<div class="space-y-4">
		{#each byYear(entries) as [year, plays] (year)}
			<div>
				{#if year}<SectionLabel variant="heading">{year}</SectionLabel>{/if}
				<div
					class="border-primary-200 dark:border-primary-700 divide-primary-100 dark:divide-primary-800 divide-y rounded border"
				>
					{#each plays as e (e.campaignId)}
						{@const style = campaignPaletteStyle(e.campaignCode)}
						<!-- One line when wide; when narrow the title takes the first line, the date and
						     campaign the second, and the investigators, difficulty and ending join
						     them when they fit, else take a third line. -->
						<div class="@container" {style}>
							<div
								class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 px-3 py-2 text-sm @md:flex-nowrap"
							>
								<div
									class="flex min-w-0 basis-full items-center gap-2.5 @md:order-2 @md:basis-auto"
								>
									<CampaignBadge campaignCode={e.campaignCode} size="sm" />
									<span
										class="min-w-0 @md:truncate {e.title
											? 'text-black dark:text-white'
											: `font-semibold ${style ? 'text-(--campaign-text-light) dark:text-(--campaign-text-dark)' : 'text-primary-400'}`}"
										>{playTitle(e.title, e.campaignCode)}</span
									>
								</div>
								{#if dates.shown && dates.detail !== 'year'}
									<span
										class="text-primary-400 shrink-0 pl-8.5 tabular-nums @md:order-1 @md:w-12 @md:pl-0"
										>{monthDay(e)}</span
									>
								{/if}
								{#if e.title}
									<span
										class="{dates.shown
											? ''
											: 'pl-8.5 @md:pl-0'} max-w-full min-w-0 truncate text-xs font-semibold @md:order-3 {style
											? 'text-(--campaign-text-light) dark:text-(--campaign-text-dark)'
											: 'text-primary-400'}"
									>
										{campaignName(e.campaignCode)}
									</span>
								{/if}
								<div class="ml-auto flex shrink-0 items-center gap-2 @md:order-4">
									{#if e.investigators.length}
										<div class="flex gap-1">
											{#each e.investigators as code (code)}
												{@const card = cardByCode(code)}
												{#if card}<CardSquare {card} small />{/if}
											{/each}
										</div>
									{/if}
									<DifficultyCoin difficulty={e.difficulty as Difficulty} {tip} />
									<OutcomeFace
										kind={e.ending?.kind ?? null}
										label={endingLabel(e)}
										ending={e.ending ? { campaignCode: e.campaignCode, key: e.ending.key } : null}
									/>
									{#if logSheets[e.campaignId]}
										<button
											type="button"
											aria-label={m.archive_log_sheet_open()}
											onclick={() => openLog(e)}
											onmouseenter={(ev) => tip.showText(m.archive_log_sheet_open(), ev)}
											onmouseleave={tip.hide}
											class="text-primary-500 dark:text-primary-400 hover:text-secondary-600 dark:hover:text-secondary-300 flex cursor-pointer items-center"
										>
											<FaIcon icon={FaIconType.Article} />
										</button>
									{/if}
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
	<CappedList items={sorted} modalTitle={m.widget_calendar()} list={timeline} />
{:else}
	<WidgetEmpty>{m.home_calendar_empty()}</WidgetEmpty>
{/if}

<HoverTip {tip} />
<CampaignLogModal
	isOpen={viewing !== null}
	onClose={() => (viewing = null)}
	title={viewing?.title ?? ''}
	{sheets}
	values={viewing?.values ?? new Map()}
/>
