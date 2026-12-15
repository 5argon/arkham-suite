<!--
@component
A Major League Arkham season's rounds under their stages, each a box-art button. `onSelect` gets
the round picked.
-->
<script lang="ts">
	import { Button, GraphicButton, SectionSeparator } from '@5argon/arkham-life-ui';
	import { color } from '@5argon/arkham-kohaku';
	import { ProductIcon } from '@5argon/arkham-icon';
	import * as m from '$lib/paraglide/messages.js';
	import { type MlaRound, mlaFinishedSeasons, mlaStageRounds } from '$lib/campaign/mla/mla-rounds';

	const { onSelect }: { onSelect: (round: MlaRound) => void } = $props();

	const seasons = mlaFinishedSeasons().map((s) => s.db.season);
	let season = $state(seasons.at(-1) ?? null);
	const stages = $derived(season === null ? [] : mlaStageRounds(season));
</script>

<div class="my-3 flex flex-wrap justify-center gap-2">
	{#each seasons as number (number)}
		<Button
			label={m.archive_mla_season({ number })}
			highlighted={season === number}
			onClick={() => (season = number)}
		/>
	{/each}
</div>

{#each stages as stage (stage.id)}
	<SectionSeparator title={stage.name} />
	<div class="my-2 flex flex-wrap justify-center gap-1">
		{#each stage.rounds as round (round.match)}
			<GraphicButton
				text={round.scenarioName}
				subtext={round.name}
				graphic={round.product ? `/image/product/${round.product}.webp` : ''}
				accentColor={round.product
					? color.getColor(color.productToColors(round.product), 950, false)
					: undefined}
				small
				onClick={() => onSelect(round)}
			>
				{#if round.product}
					<ProductIcon product={round.product} />
				{/if}
			</GraphicButton>
		{/each}
	</div>
{/each}
