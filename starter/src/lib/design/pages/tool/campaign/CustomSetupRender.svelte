<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import {
		type EncounterSet,
		isEncounterSetWithModification,
		type ScenarioSetupSub
	} from '$lib/core/campaign';
	import { getEncounterSetFlag } from '$lib/utility/encounter-set-flag';
	import { parseArkhamMarkup } from '@5argon/arkham-life-ui';
	import { ChaosTokenDisplay, FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { Campaign as KohakuCampaign, ChaosToken } from '@5argon/arkham-kohaku';

	import EncounterIconWithLabel from './EncounterIconWithLabel.svelte';
	import { m as stringMessages } from '@5argon/arkham-string';
	import type { Snippet } from 'svelte';

	interface Props {
		setup: ScenarioSetupSub;
		notCommon?: boolean;
		campaign?: KohakuCampaign;
	}

	let { setup, notCommon = false, campaign = undefined }: Props = $props();

	// Notes with an encounter set icon first, then the plain ones, each in data order.
	const sortedNotes = $derived([
		...(setup.notes ?? []).filter((n) => n.encounterSet !== undefined),
		...(setup.notes ?? []).filter((n) => n.encounterSet === undefined)
	]);

	// Runs of the same token, so 5 Curse tokens can show as "5×" and 1 icon.
	function groupTokens(tokens: ChaosToken[]): { token: ChaosToken; count: number }[] {
		const groups: { token: ChaosToken; count: number }[] = [];
		for (const token of tokens) {
			const last = groups.at(-1);
			if (last?.token === token) last.count++;
			else groups.push({ token, count: 1 });
		}
		return groups;
	}

	function getTopicIcon(): FaIconType | undefined {
		if (!campaign) return undefined;

		// The Forgotten Age uses Exploration Deck
		if (
			campaign === KohakuCampaign.TheForgottenAge ||
			campaign === KohakuCampaign.ReturnToTheForgottenAge
		) {
			return FaIconType.SetupReferenceExplorationDeck;
		}

		// The Circle Undone uses Spectral Deck
		if (
			campaign === KohakuCampaign.TheCircleUndone ||
			campaign === KohakuCampaign.ReturnToTheCircleUndone
		) {
			return FaIconType.SetupReferenceSpectralDeck;
		}

		// The Scarlet Keys uses Concealed Mini-Cards
		if (campaign === KohakuCampaign.TheScarletKeys) {
			return FaIconType.SetupReferenceConcealedMiniCards;
		}

		return undefined;
	}
</script>

{#snippet difficultyTokens(tokens: ChaosToken[] | undefined)}
	{#if tokens !== undefined}
		{#each tokens as gc, i (i)}
			<ChaosTokenDisplay token={gc} hideLabel noColor sealed />
		{/each}
	{:else}
		-
	{/if}
{/snippet}

{#snippet difficultySection(labelFn: () => string, tokens: ChaosToken[] | undefined)}
	<div class="flex items-center gap-1">
		<span class="text-primary-700 dark:text-primary-300">{labelFn()}</span>
		{@render difficultyTokens(tokens)}
	</div>
{/snippet}

{#snippet levelTwo(topic: string, content: Snippet)}
	<div class="pl-4 flex items-center gap-2 my-1">
		<span class="shrink-0 text-primary-700 dark:text-primary-300">{topic}:</span>
		<span class="text-primary-700 dark:text-primary-300">
			{@render content()}
		</span>
	</div>
{/snippet}

{#snippet encounterIcon(set: EncounterSet)}
	{@const flag = getEncounterSetFlag(set.kohakuEncounterSet)}
	<EncounterIconWithLabel
		coreSet={flag === 'core'}
		returnToSet={flag === 'return-to'}
		scenarioSet={flag === 'scenario'}
		kohakuEncounterSet={set.kohakuEncounterSet}
	/>
{/snippet}

<ul class="custom">
	{#if setup.addBasicWeakness !== undefined || setup.addChaosToken !== undefined || setup.addChaosTokenPerDifficulty !== undefined || setup.addChaosTokenConditional !== undefined || setup.startingDoom !== undefined}
		{#if !notCommon}
			<div class="my-1">
				<FaIcon duotone icon={FaIconType.SetupReferenceSetupChanges} />
				<span class="text-primary-700 dark:text-primary-300">{m.campaign_setup_changes()}</span>
			</div>
		{/if}
		<div
			class={notCommon
				? 'pl-4 border-l-2 border-secondary-700/50 dark:border-secondary-300/50'
				: ''}
		>
			{#if setup.addBasicWeakness !== undefined}
				{@render levelTwo(
					m.campaign_add_basic_weakness({
						basicWeakness: stringMessages.playerCategoryBasicWeakness()
					}),
					basicWeaknessContent
				)}
			{/if}

			{#snippet basicWeaknessContent()}
				{#if setup.addBasicWeakness}
					<span class="font-bold italic">
						{setup.addBasicWeakness.map((x) => x.trait).join(', ')}
					</span>
				{/if}
			{/snippet}

			{#if setup.addChaosToken !== undefined || setup.addChaosTokenPerDifficulty !== undefined || setup.addChaosTokenConditional !== undefined}
				{@render levelTwo(m.campaign_add_chaos_token(), chaosTokenContent)}
			{/if}

			{#snippet chaosTokenContent()}
				{#if setup.addChaosToken !== undefined}
					{#each setup.addChaosToken as gc, i (i)}
						<ChaosTokenDisplay token={gc} noColor sealed />
					{/each}
				{:else if setup.addChaosTokenPerDifficulty !== undefined}
					<div class="flex flex-wrap gap-x-2 gap-y-1">
						{@render difficultySection(
							stringMessages.gameDifficultyEasy,
							setup.addChaosTokenPerDifficulty.easy
						)}
						{@render difficultySection(
							stringMessages.gameDifficultyStandard,
							setup.addChaosTokenPerDifficulty.standard
						)}
						{@render difficultySection(
							stringMessages.gameDifficultyHard,
							setup.addChaosTokenPerDifficulty.hard
						)}
						{@render difficultySection(
							stringMessages.gameDifficultyExpert,
							setup.addChaosTokenPerDifficulty.expert
						)}
					</div>
				{/if}
				{#if setup.addChaosTokenConditional !== undefined}
					<div class="flex flex-col gap-1">
						{#each setup.addChaosTokenConditional as c, i (i)}
							<div class="flex items-center gap-1 whitespace-nowrap">
								{#each groupTokens(c.tokens) as g, j (j)}
									{#if g.count > 2}
										<span class="text-primary-700 dark:text-primary-300">{g.count}×</span>
										<ChaosTokenDisplay token={g.token} hideLabel />
									{:else}
										{#each Array(g.count).fill(g.token) as t, k (k)}
											<ChaosTokenDisplay token={t} hideLabel />
										{/each}
									{/if}
								{/each}
								<span class="text-primary-500 dark:text-primary-300"
									>{@html parseArkhamMarkup(c.condition)}</span
								>
							</div>
						{/each}
					</div>
				{/if}
			{/snippet}

			{#if setup.startingDoom !== undefined}
				{@render levelTwo(m.campaign_starting_doom(), startingDoomContent)}
			{/if}

			{#snippet startingDoomContent()}
				{#if setup.startingDoom !== undefined}
					<div class="flex flex-col gap-1">
						{#each setup.startingDoom as d, i (i)}
							<div class="flex items-baseline gap-2">
								<span class="shrink-0 text-primary-700 dark:text-primary-300"
									>{@html parseArkhamMarkup(d.amount)}</span
								>
								{#if d.condition !== undefined}
									<span class="text-primary-500 dark:text-primary-300"
										>{@html parseArkhamMarkup(d.condition)}</span
									>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			{/snippet}
		</div>
	{/if}
	{#if setup.notes !== undefined}
		<div class="mt-2">
			{#if !notCommon}
				<div class="my-1">
					<FaIcon duotone icon={FaIconType.SetupReferenceNotes} />
					<span class="text-primary-700 dark:text-primary-300">{m.campaign_notes()}</span>
				</div>
			{/if}
			{#each sortedNotes as n, i (i)}
				<div
					class={notCommon
						? 'pl-4 border-l border-secondary-700/20 dark:border-secondary-300/20'
						: 'note-pad'}
				>
					{#if n.encounterSet !== undefined}
						{@const flag = getEncounterSetFlag(n.encounterSet.kohakuEncounterSet)}
						<EncounterIconWithLabel
							coreSet={flag === 'core'}
							returnToSet={flag === 'return-to'}
							scenarioSet={flag === 'scenario'}
							kohakuEncounterSet={n.encounterSet.kohakuEncounterSet}
							subText={n.what}
						/>
					{:else}
						{#if n.topic !== undefined}
							{@const topicIcon = getTopicIcon()}
							<span
								class="inline-flex items-center border rounded-l px-2 mr-1 border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300"
							>
								{#if topicIcon !== undefined}
									<span class="flex mr-1.5"><FaIcon duotone icon={topicIcon} /></span>
								{/if}
								{n.topic}
							</span>
						{/if}
						<span class="text-primary-500 dark:text-primary-300"
							>{@html parseArkhamMarkup(n.what)}</span
						>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
	{#if setup.specialGather !== undefined}
		<div class="my-1">
			<FaIcon duotone icon={FaIconType.SetupReferenceAdditionalCards} />
			<span class="text-primary-700 dark:text-primary-300">{m.campaign_additional_cards()}</span>
		</div>
		<div
			class={notCommon ? 'pl-4 border-l border-secondary-700/20 dark:border-secondary-300/20' : ''}
		>
			{#each setup.specialGather as sg, i (i)}
				{#if isEncounterSetWithModification(sg)}
					{@const flag = getEncounterSetFlag(sg.encounterSet.kohakuEncounterSet)}
					<EncounterIconWithLabel
						coreSet={flag === 'core'}
						returnToSet={flag === 'return-to'}
						scenarioSet={flag === 'scenario'}
						kohakuEncounterSet={sg.encounterSet.kohakuEncounterSet}
						subText={sg.what?.join(', ')}
					/>
				{:else}
					{@render encounterIcon(sg)}
				{/if}
			{/each}
		</div>
	{/if}
</ul>

<style>
	.custom {
		color: grey;
		font-size: small;
	}

	.note-pad {
		padding-bottom: 2px;
	}

	ul {
		list-style: none;
		padding-inline-start: 0px;
	}
</style>
