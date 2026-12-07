<!-- @component Campaign plays by year from their finish (or start) dates, newest first, with each play's outcome; only in that order when dates are stripped. Each play shows its day, or its month when the profile keeps only months, and nothing beside its year heading when it keeps only years. A play without a title is named by its campaign alone. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { campaignName, playTitle } from '$lib/database/record-names';
	import type { CalendarEntry } from '$lib/profile/profile-types';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import { CappedList, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { campaignPaletteStyle } from '$lib/components/campaign/campaign-identity';

	let { calendar }: { calendar: CalendarEntry[] } = $props();

	const dates = profileDates();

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

	const stateMeta: Record<string, { label: string; cls: string }> = {
		cleared: {
			label: m.home_calendar_state_win(),
			cls: 'text-secondary-600 dark:text-secondary-400'
		},
		attempted: { label: m.home_calendar_state_loss(), cls: 'text-amber-600 dark:text-amber-400' },
		special: { label: m.home_calendar_state_special(), cls: 'text-purple-500' }
	};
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
						{@const meta = e.outcome ? stateMeta[e.outcome] : null}
						{@const style = campaignPaletteStyle(e.campaignCode)}
						<!-- One line when wide; when narrow the title takes the first line and the date,
						     campaign and result share the second. -->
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
											: 'pl-8.5 @md:pl-0'} min-w-0 flex-1 basis-0 truncate text-xs font-semibold @md:order-3 @md:flex-initial @md:basis-auto {style
											? 'text-(--campaign-text-light) dark:text-(--campaign-text-dark)'
											: 'text-primary-400'}"
									>
										{campaignName(e.campaignCode)}
									</span>
								{/if}
								{#if meta}
									<span class="ml-auto shrink-0 font-semibold @md:order-4 {meta.cls}"
										>{meta.label}</span
									>
								{/if}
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
