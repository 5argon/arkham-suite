<script lang="ts">
	import {
		Button,
		ButtonGroup,
		FaIconType,
		GraphicButton,
		InvestigatorList,
		MarginText,
		PageLead,
		productImageUrl,
		SectionSeparator
	} from '@5argon/arkham-life-ui';
	import { EncounterSetIcon, ProductIcon } from '@5argon/arkham-icon';
	import { color } from '@5argon/arkham-kohaku';

	import { snapshot } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getAllCards } from '$lib/card-data';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import MlaRoundDetail from '$lib/design/components/mla/MlaRoundDetail.svelte';
	import { mlaDate } from '$lib/mla';
	import * as m from '$lib/paraglide/messages.js';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	let selectedRound = $state<string | null>(null);

	snapshot({
		id: 'mla-round',
		capture: () => selectedRound,
		restore: (value) => {
			selectedRound = value;
		}
	});

	const seasonParam = $derived(`s${data.season.number}`);

	const cardByCode = new Map(getAllCards().map((card) => [card.code, card]));
	const investigators = $derived(
		data.investigators.flatMap((code) => {
			const card = cardByCode.get(code);
			return card ? [card] : [];
		})
	);
</script>

<OpenGraph
	description={data.season.summary}
	image="image/resource/limited.webp"
	title={data.season.name}
	url={`/mla/${seasonParam}`}
/>

<PageLead title={data.season.name} />

<p class="text-primary-700 dark:text-primary-300 mb-4 text-center text-sm">
	{m.mla_season_dates({ start: mlaDate(data.season.start), end: mlaDate(data.season.end) })}
</p>

<div class="mb-6 flex justify-center">
	<ButtonGroup>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.mla_official_rules()}
			onClick={data.links.rules}
		/>
		<Button
			icon={FaIconType.ExternalLink}
			label={m.mla_match_videos()}
			onClick={data.links.playlist}
		/>
	</ButtonGroup>
</div>

<SectionSeparator title={m.mla_investigators_button()} />

<div class="mx-auto mb-4 max-w-3xl">
	<InvestigatorList {investigators} highlightStatsAtLeast={4} dimStatsAtMost={2} />
</div>

<div class="mb-6 flex justify-center">
	<Button
		label={m.mla_investigators_button()}
		onClick={resolve('/mla/[season]/investigators', { season: seasonParam })}
	/>
</div>

<SectionSeparator title={m.mla_rounds()} />

{#each data.stages as stage (stage.id)}
	{@const picked = stage.rounds.find((round) => round.id === selectedRound)}
	<SectionSeparator inner title={stage.name} />
	<div class="flex flex-wrap justify-center gap-2">
		{#each stage.rounds as round (round.id)}
			<GraphicButton
				small
				text={round.scenarioName}
				subtext={round.name}
				graphic={round.art ?? (round.product ? productImageUrl(round.product) : '')}
				accentColor={round.product
					? color.getColor(color.productToColors(round.product), 950, false)
					: undefined}
				active={selectedRound === null ? undefined : selectedRound === round.id}
				onClick={() => (selectedRound = selectedRound === round.id ? null : round.id)}
			>
				{#if round.encounterSet}
					<EncounterSetIcon encounterSet={round.encounterSet} />
				{:else if round.product}
					<ProductIcon product={round.product} />
				{/if}
			</GraphicButton>
		{/each}
	</div>
	{#if picked}
		<MlaRoundDetail classChallengeNote={data.classChallengeNote} round={picked} />
	{/if}
{/each}

<SectionSeparator title={m.mla_rules()} />
<MarginText>
	<ul class="text-primary-900 dark:text-primary-100 list-disc space-y-2 pl-5">
		{#each data.rules as rule (rule)}
			<li>{rule}</li>
		{/each}
	</ul>
</MarginText>
