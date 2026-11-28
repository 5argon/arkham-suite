<!-- @component Every investigator there is to play, by class, lit with the decks that ran them; each links to the investigator's page. -->
<script lang="ts">
	import { CardClass, type Card } from '@5argon/arkham-kohaku';
	import { investigatorClass } from '$lib/campaign/decks/card-identity';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { InvestigatorPortrait, classTone } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		roster,
		careers
	}: {
		/** The investigators there are to play, already narrowed to the page's class. */
		roster: Card[];
		careers: InvestigatorCareer[];
	} = $props();

	const ctx = getProfileContext();
	const decksOf = $derived(new Map(careers.map((c) => [c.code, c.decks])));
	const groups = $derived(
		Object.values(CardClass).flatMap((cls) => {
			const cards = roster.filter((c) => investigatorClass(c.code) === cls);
			return cards.length
				? [{ cls: cls as string, cards, played: cards.filter((c) => decksOf.has(c.code)).length }]
				: [];
		})
	);
</script>

<div class="space-y-3">
	{#each groups as g (g.cls)}
		{@const tone = classTone(g.cls)}
		<div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
			<p class="flex w-28 shrink-0 items-baseline gap-1.5 text-sm sm:pt-2.5">
				<span class="{tone.text} font-semibold">{m.shared_class({ class: g.cls })}</span>
				<span class="text-primary-500 text-xs tabular-nums">{g.played}/{g.cards.length}</span>
			</p>
			<div class="flex flex-wrap gap-1.5">
				{#each g.cards as card (card.code)}
					{@const decks = decksOf.get(card.code) ?? 0}
					<InvestigatorPortrait
						code={card.code}
						href="{ctx.base}/investigators/{investigatorSlug(card.code)}"
						size="h-11 w-11"
						dim={decks === 0}
						badge={decks > 0 ? decks : null}
						title={decks > 0
							? m.investigators_roster_played({ name: card.name, count: decks })
							: m.investigators_roster_unplayed({ name: card.name })}
					/>
				{/each}
			</div>
		</div>
	{/each}
</div>
