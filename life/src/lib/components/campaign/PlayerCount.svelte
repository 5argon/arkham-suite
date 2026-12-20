<!-- @component A play's player count as card text writes it, the number and the per-investigator glyph ("4[per_investigator]"); one player reads "True Solo", or "2-Handed Solo" when one person piloted several decks ("Multi-Handed Solo" before the hands are numbered). A range ("3-4[per_investigator]") when given `upTo`. Hovers to the count in words when given a `tip`. -->
<script lang="ts">
	import { ArkhamIcon } from '@5argon/arkham-icon';
	import * as m from '$lib/paraglide/messages.js';

	let {
		players,
		multiHanded = false,
		hands,
		upTo,
		tip
	}: {
		players: number;
		/** The most players, when counts differ: shown as a range from `players`. */
		upTo?: number;
		/** A one-player play where one person piloted several decks. */
		multiHanded?: boolean;
		/** A multi-handed play's hands, once numbered. */
		hands?: number;
		/** Shows the count in words on hover. */
		tip?: { showText: (text: string, e: MouseEvent) => void; hide: () => void };
	} = $props();

	const range = $derived(upTo != null && upTo > players);
	const solo = $derived(players === 1 && !range);
	const label = $derived(
		range
			? m.shared_players_range({ min: players, max: upTo ?? players })
			: !solo
				? m.shared_players({ count: players })
				: multiHanded
					? hands
						? m.shared_players_x_handed({ hands })
						: m.shared_players_multi_handed()
					: m.shared_players_true_solo()
	);
</script>

<span
	role="img"
	aria-label={label}
	class="inline-flex items-center gap-0.5 whitespace-nowrap {tip ? 'cursor-default' : ''}"
	onmouseenter={tip && !solo ? (e) => tip.showText(label, e) : undefined}
	onmouseleave={tip?.hide}
>
	{#if solo}
		{label}
	{:else}
		<span class="tabular-nums">{range ? `${players}-${upTo}` : players}</span>
		<ArkhamIcon icon="[per_investigator]" />
	{/if}
</span>
