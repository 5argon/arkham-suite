<!-- @component An investigator's introduction: both sides of their card, name, stat line, and the subject's decks, XP and first and last play with them. A side opens them large, and the count of decks opens the decks. -->
<script lang="ts">
	import {
		CardMagnifiedModal,
		HealthSanity,
		ImageIconClass,
		ImageIconCommit,
		getCardBackImagePath,
		getCardImagePath
	} from '@5argon/arkham-life-ui';
	import { ArkhamIcon } from '@5argon/arkham-icon';
	import { CardClass, type ArkhamInlineIcon, type Card } from '@5argon/arkham-kohaku';
	import { investigatorClass, investigatorName } from '$lib/campaign/decks/card-identity';
	import { DOMINANT_SKILL, WEAK_SKILL } from '$lib/campaign/decks/investigator-views';
	import { countedDecks, type CountSource } from '$lib/campaign/decks/deck-views';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import {
		DecksModal,
		DecksModalState,
		StatNumbers,
		WidgetEmpty,
		WidgetNote,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import CardSideButton from '../CardSideButton.svelte';

	let {
		card,
		career,
		source
	}: {
		card: Card | null;
		career: InvestigatorCareer | null;
		/** The investigator's decks, which the count of decks opens. */
		source: CountSource;
	} = $props();

	const modal = new DecksModalState();

	const dates = profileDates();
	const cls = $derived(card ? investigatorClass(card.code) : 'neutral');
	const traits = $derived((card?.traits ?? []).filter(Boolean).join(' · '));
	const sides = $derived.by(() => {
		if (!card) return [];
		const back = getCardBackImagePath(card, 'full');
		return [
			{
				src: getCardImagePath(card.code, 'full'),
				alt: m.investigators_header_front({ name: card.name })
			},
			...(back ? [{ src: back, alt: m.investigators_header_back({ name: card.name }) }] : [])
		];
	});

	let magnified = $state(false);
</script>

{#if card}
	<div class="@container">
		<div class="flex flex-col gap-5 @3xl:flex-row @3xl:items-center @3xl:gap-6">
			<div class="grid shrink-0 grid-cols-2 gap-2 @3xl:w-120">
				{#each sides as side (side.src)}
					<CardSideButton {...side} onclick={() => (magnified = true)} />
				{/each}
			</div>

			<div class="flex min-w-0 flex-1 flex-col gap-4">
				<div class="flex flex-col items-center gap-1 text-center">
					<p class="{classTone(cls).text} flex items-center gap-2 text-2xl leading-tight font-bold">
						<!-- The coloured class graphic; Neutral has none, so it keeps its glyph. -->
						{#if cls === CardClass.Neutral}
							<span class="flex text-xl"><ArkhamIcon icon={`[${cls}]` as ArkhamInlineIcon} /></span>
						{:else}
							<ImageIconClass cardClass={cls as CardClass} size="lg" />
						{/if}
						{investigatorName(card.code)}
					</p>
					{#if card.subname}
						<p class="text-primary-600 dark:text-primary-300 text-sm">{card.subname}</p>
					{/if}
					{#if traits}
						<p class="text-primary-500 text-xs italic">{traits}</p>
					{/if}
					<div class="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
						<HealthSanity health={card.health} sanity={card.sanity} />
						<ImageIconCommit {card} highlightAtLeast={DOMINANT_SKILL} dimAtMost={WEAK_SKILL} />
					</div>
				</div>

				{#if career}
					<div>
						<StatNumbers
							rows={[
								[
									{
										value: career.decks,
										label: m.investigators_decks_unit({ count: career.decks }),
										decks: () => ({
											title: investigatorName(card.code),
											summary: m.cards_decks({ count: career.decks }),
											decks: countedDecks(source, career.decks, () => true)
										})
									},
									{ value: career.xp, label: m.investigators_career_xp() },
									{ value: career.upgrades, label: m.investigators_career_upgrades() }
								]
							]}
							{modal}
						/>
						{#if dates.shown && career.firstPlayed != null}
							<WidgetNote>
								<!-- One date when both read the same, as they can with only months or years kept. -->
								{dates.text(career.firstPlayed) === dates.text(career.lastPlayed)
									? (dates.detail === 'day'
											? m.investigators_header_played_on
											: m.investigators_header_played_in)({ date: dates.text(career.firstPlayed) })
									: m.investigators_header_played_between({
											first: dates.text(career.firstPlayed),
											last: dates.text(career.lastPlayed)
										})}
							</WidgetNote>
						{/if}
					</div>
				{:else}
					<WidgetEmpty>{m.investigators_header_unplayed()}</WidgetEmpty>
				{/if}
			</div>
		</div>
	</div>
	<CardMagnifiedModal {card} isShowing={magnified} onClose={() => (magnified = false)} />
	<DecksModal {modal} />
{/if}
