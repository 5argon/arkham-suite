<!-- @component The standout decks: most XP spent, most upgrades, the largest and the smallest list. -->
<script lang="ts">
	import { cardByCode } from '$lib/card-data';
	import type { DeckRecordLine } from '$lib/campaign/decks/deck-views';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		InvestigatorPortrait,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { lines }: { lines: DeckRecordLine[] } = $props();

	const ctx = getProfileContext();
</script>

{#if lines.length}
	<ul class="divide-primary-100 dark:divide-primary-800/60 divide-y">
		{#each lines as line (line.id)}
			{@const d = line.deck}
			{@const href = `${ctx.base}/investigators/${investigatorSlug(d.investigator)}`}
			<li class="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
				<InvestigatorPortrait code={d.investigator} {href} size="h-11 w-11" />
				<div class="min-w-0 flex-1">
					<p class="text-primary-500 text-xs font-medium">{m.decks_record({ id: line.id })}</p>
					<a
						{href}
						class="{classTone(d.cls).text} block truncate text-sm font-semibold hover:underline"
					>
						{cardByCode(d.investigator)?.name ?? d.investigator}
					</a>
					<p class="text-primary-500 truncate text-xs">
						{[d.name, d.campaign?.title].filter(Boolean).join(' · ')}
					</p>
				</div>
				<p class="shrink-0 text-right">
					<span class="text-2xl leading-none font-bold text-black tabular-nums dark:text-white">
						{line.value}
					</span>
					<span class="text-primary-500 block text-xs">{m.decks_record_unit({ id: line.id })}</span>
				</p>
			</li>
		{/each}
	</ul>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
