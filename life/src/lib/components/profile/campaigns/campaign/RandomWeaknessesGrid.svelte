<!-- @component The random basic weaknesses a campaign's scenarios drew, as the basic weakness squares of every trait any of those scenarios draws from, lit with the times each was drawn; pressing a lit one lists the campaigns that drew it. -->
<script lang="ts">
	import type { Product } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import type { Tally } from '$lib/campaign/utils/tally';
	import { basicWeaknessPool, weaknessChapters } from '$lib/campaign/decks/card-views';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import { scenarioMeta } from '$lib/campaign/utils/scenario-meta';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import type { CardSquareItem } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import BasicWeaknessesView from '../../cards/BasicWeaknessesView.svelte';

	let {
		draws,
		family,
		scenarios,
		products
	}: {
		/** By card, each with the plays that drew it. */
		draws: Record<string, Tally> | undefined;
		/** The campaign-data code `scenarios` belong to. */
		family: string;
		/** The scenarios whose `randomized_weakness` picker sets the traits. */
		scenarios: readonly string[];
		/** The products whose weaknesses count. */
		products: Product[] | null;
	} = $props();

	const profile = getProfileContext();
	/** Every trait either scenario's random weakness picker draws from. */
	const traits = $derived(
		new Set(
			scenarios.flatMap(
				(s) =>
					scenarioMeta(family, s)?.choices?.find((c) => c.id === 'randomized_weakness')?.cardFilter
						?.traits ?? []
			)
		)
	);
	const drawn = $derived(draws ?? {});
	const pool = $derived(
		basicWeaknessPool(products, Object.keys(drawn)).filter(
			(c) => c.code in drawn || (c.traits ?? []).some((t) => traits.has(t))
		)
	);
	const chapters = $derived(
		weaknessChapters(
			pool,
			Object.entries(drawn).map(([code, t]) => ({ code, decks: t.total })),
			products,
			(code) =>
				tallyDetail(drawn[code], m.campaign_random_weakness_never, (times) =>
					m.campaign_random_weakness_drawn({ times })
				)
		)
	);
	const action = ({ code }: CardSquareItem) => {
		const plays = drawn[code]?.plays ?? [];
		return plays.length && profile?.countedPlays.available
			? () => profile.countedPlays.open(cardByCode(code)?.name ?? code, plays)
			: undefined;
	};
</script>

<BasicWeaknessesView {chapters} {action} />
