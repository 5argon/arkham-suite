<!-- @component How far the subject has gone with each class: the main class as a banner, the others as cards. Each shows its decks, the investigators played out of the class's roster, the class's cards used, and the campaigns won (while campaigns show). -->
<script lang="ts">
	import type { ClassAffinity } from '$lib/campaign/decks/investigator-views';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { recordText } from '$lib/campaign/decks/play-record';
	import {
		BarList,
		InvestigatorPortrait,
		PANEL,
		SectionLabel,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		classes,
		lead = true,
		campaigns
	}: {
		/** Most decks first. */
		classes: ClassAffinity[];
		/** Label the first class as the main one; off on a class's own page. */
		lead?: boolean;
		/** Show what comes from campaign records (wins, endings); off while campaigns are hidden. */
		campaigns: boolean;
	} = $props();

	const ctx = getProfileContext();
	const played = $derived(classes.filter((c) => c.decks > 0));
	const main = $derived(played[0] ?? null);
	const others = $derived(played.slice(1));
	const unplayed = $derived(classes.filter((c) => c.decks === 0));

	const className = (c: ClassAffinity) => m.shared_class({ class: c.cls });
	const percent = (share: number) => `${Math.round(share * 100)}%`;
	const meters = (c: ClassAffinity) => [
		{
			id: 'investigators',
			label: m.investigators_affinity_investigators(),
			value: c.played,
			max: Math.max(1, c.roster),
			text: `${c.played}/${c.roster}`,
			tone: c.cls
		},
		{
			id: 'cards',
			label: m.investigators_affinity_cards(),
			value: c.cardsPlayed,
			max: Math.max(1, c.cardsOwned),
			text: `${c.cardsPlayed}/${c.cardsOwned}`,
			tone: c.cls
		},
		...(campaigns
			? [
					{
						id: 'won',
						label: m.investigators_affinity_won(),
						value: c.record.wins.total,
						max: Math.max(1, c.record.plays.total),
						text: `${c.record.wins.total}/${c.record.plays.total}`,
						detail: recordText(c.record),
						tone: c.cls
					}
				]
			: [])
	];
</script>

{#snippet links(c: ClassAffinity)}
	<p class="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
		<a href="{ctx.base}/investigators/{c.cls}" class="{classTone(c.cls).text} hover:underline">
			{m.framework_link_to({
				label: m.investigators_affinity_link_investigators({ cls: className(c) })
			})}
		</a>
		<a href="{ctx.base}/cards/{c.cls}" class="{classTone(c.cls).text} hover:underline">
			{m.framework_link_to({ label: m.investigators_affinity_link_cards({ cls: className(c) }) })}
		</a>
	</p>
{/snippet}

{#snippet portraits(c: ClassAffinity, size: string)}
	<div class="flex flex-wrap gap-1.5">
		{#each c.top as code (code)}
			<InvestigatorPortrait
				{code}
				href="{ctx.base}/investigators/{investigatorSlug(code)}"
				{size}
			/>
		{/each}
	</div>
{/snippet}

{#snippet row(c: ClassAffinity, isMain: boolean)}
	{@const tone = classTone(c.cls)}
	<div class="{PANEL} {tone.stripe} {isMain ? tone.tint : ''} border-l-4 {isMain ? 'p-4' : 'p-3'}">
		<div
			class="grid grid-cols-1 items-center gap-x-8 gap-y-3 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
		>
			<div class="space-y-2">
				<div>
					{#if isMain && lead}
						<SectionLabel>{m.investigators_affinity_main()}</SectionLabel>
					{/if}
					<p class="{tone.text} {isMain ? 'text-3xl' : 'text-xl'} leading-tight font-bold">
						{className(c)}
					</p>
					<p class="text-primary-700 dark:text-primary-200 {isMain ? 'text-sm' : 'text-xs'}">
						{m.investigators_affinity_decks({ count: c.decks, percent: percent(c.share) })}
						· {m.investigators_affinity_xp({ xp: c.xp })}
					</p>
				</div>
				{@render portraits(c, isMain ? 'h-12 w-12' : 'h-9 w-9')}
				{@render links(c)}
			</div>
			<BarList rows={meters(c)} />
		</div>
	</div>
{/snippet}

{#if main}
	<div class="@container space-y-3">
		{@render row(main, true)}
		{#each others as c (c.cls)}
			{@render row(c, false)}
		{/each}

		{#if unplayed.length}
			<p class="text-primary-500 text-xs">
				{m.investigators_affinity_unplayed()}
				{#each unplayed as c, i (c.cls)}
					{#if i > 0},
					{/if}
					<a
						href="{ctx.base}/investigators/{c.cls}"
						class="{classTone(c.cls).text} font-semibold hover:underline">{className(c)}</a
					>
				{/each}
			</p>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
