<!-- @component The standout decks: most XP spent, most upgrades, the largest and the smallest list, each under its campaign while campaigns show. -->
<script lang="ts">
	import { cardByCode } from '$lib/card-data';
	import { playTitle } from '$lib/database/record-names';
	import type { DeckRecordLine } from '$lib/campaign/decks/deck-views';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		BIG_NUMBER,
		HoverTip,
		HoverTipState,
		InvestigatorPortrait,
		MemberAvatar,
		ROW_DIVIDER,
		SectionLabel,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		lines,
		campaigns
	}: {
		lines: DeckRecordLine[];
		/** Show what comes from campaign records (wins, endings); off while campaigns are hidden. */
		campaigns: boolean;
	} = $props();

	const ctx = getProfileContext();
	const tip = new HoverTipState();
</script>

{#if lines.length}
	<ul class={ROW_DIVIDER}>
		{#each lines as line (line.id)}
			{@const d = line.deck}
			{@const href = `${ctx.base}/investigators/${investigatorSlug(d.investigator)}`}
			<li class="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
				<InvestigatorPortrait code={d.investigator} {href} size="h-11 w-11" />
				<MemberAvatar member={d.member} {tip} />
				<div class="min-w-0 flex-1">
					<SectionLabel>{m.decks_record({ id: line.id })}</SectionLabel>
					<a
						{href}
						class="{classTone(d.cls).text} block truncate text-sm font-semibold hover:underline"
					>
						{cardByCode(d.investigator)?.name ?? d.investigator}
					</a>
					<p class="text-primary-500 truncate text-xs">
						{[
							d.name,
							campaigns
								? d.campaign
									? playTitle(d.campaign.title, d.campaign.code)
									: d.free
										? m.shared_deck_no_campaign()
										: null
								: null
						]
							.filter(Boolean)
							.join(' · ')}
					</p>
				</div>
				<p class="shrink-0 text-right">
					<span class={BIG_NUMBER.md}>{line.value}</span>
					<span class="text-primary-500 block text-xs">{m.decks_record_unit({ id: line.id })}</span>
				</p>
			</li>
		{/each}
	</ul>
	<HoverTip {tip} />
{:else}
	<WidgetEmpty>{m.decks_records_empty()}</WidgetEmpty>
{/if}
