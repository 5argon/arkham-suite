<!-- @component Every investigator there is to play, by class, lit with the decks that ran them; each links to the investigator's page. -->
<script lang="ts">
	import { rosterByClass, type RosterEntry } from '$lib/campaign/decks/investigator-views';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		InvestigatorPortrait,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		roster
	}: {
		/** The investigators there are to play, already narrowed to the page's class. */
		roster: RosterEntry[];
	} = $props();

	const ctx = getProfileContext();
	const groups = $derived(rosterByClass(roster));
</script>

{#if groups.length}
	<div class="@container space-y-3">
		{#each groups as g (g.cls)}
			{@const tone = classTone(g.cls)}
			<div class="flex flex-col gap-1.5 @xl:flex-row @xl:items-start @xl:gap-3">
				<p class="flex w-28 shrink-0 items-baseline gap-1.5 text-sm @xl:pt-2.5">
					<span class="{tone.text} font-semibold">{m.shared_class({ class: g.cls })}</span>
					<span class="text-primary-500 text-xs tabular-nums">{g.played}/{g.entries.length}</span>
				</p>
				<div class="flex flex-wrap gap-1.5">
					{#each g.entries as r (r.card.code)}
						<InvestigatorPortrait
							code={r.card.code}
							href="{ctx.base}/investigators/{investigatorSlug(r.card.code)}"
							size="h-11 w-11"
							dim={r.decks === 0}
							badge={r.decks > 0 ? r.decks : null}
							title={r.decks > 0
								? m.investigators_roster_played({ name: r.card.name, count: r.decks })
								: m.investigators_roster_unplayed({ name: r.card.name })}
						/>
					{/each}
				</div>
			</div>
		{/each}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_roster_empty()}</WidgetEmpty>
{/if}
