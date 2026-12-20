<!-- @component Epic Campaign Mode for one deck of an Epic Campaign's campaign: the experience its investigator earned here, and, when the campaign before had the same investigator, that this is a new one rather than the one carried on. -->
<script lang="ts">
	import { Button, Checkbox, FaIconType, Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { campaignName } from '$lib/database/record-names';
	import { deckEarnedXp } from '$lib/campaign/decks/deck-career';
	import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
	import { sameInvestigatorBefore, type EpicStep } from '$lib/campaign/epic/epic';
	import NumberField from './NumberField.svelte';

	let {
		recordId,
		deckId,
		investigatorName,
		onClose
	}: {
		recordId: string;
		/** The deck shown; null keeps the modal closed. */
		deckId: string | null;
		investigatorName: string;
		onClose: () => void;
	} = $props();

	const step = $derived.by((): EpicStep | null => {
		const campaign = databaseStore.doc?.campaigns.find((c) => c.id === recordId);
		const deck = campaign?.decks.find((d) => d.id === deckId);
		return campaign && deck ? { campaign, deck } : null;
	});
	const before = $derived(
		step && databaseStore.doc ? sameInvestigatorBefore(databaseStore.doc, step) : null
	);
	const fromVersions = $derived(step ? deckEarnedXp(parseDeckVersions(step.deck)) : 0);
</script>

<Modal
	isOpen={step !== null}
	{onClose}
	title={m.archive_epic_deck_title({ investigator: investigatorName })}
	maxWidth="md"
>
	{#if step}
		<div class="flex flex-col gap-4 py-2 text-sm text-black dark:text-white">
			<div class="space-y-2">
				<NumberField
					label={m.archive_epic_experience_earned()}
					value={step.deck.experienceEarned ?? null}
					min={0}
					placeholder={String(fromVersions)}
					onCommit={(v) => databaseStore.setDeckExperienceEarned(recordId, step!.deck.id, v)}
				>
					{#snippet trailing()}
						<!-- Back to what the deck's versions tell. -->
						<Button
							label={m.archive_epic_experience_clear()}
							icon={FaIconType.Clear}
							disabled={step?.deck.experienceEarned == null}
							onClick={() => databaseStore.setDeckExperienceEarned(recordId, step!.deck.id, null)}
						/>
					{/snippet}
				</NumberField>
				<p class="text-primary-500 text-xs">
					{m.archive_epic_experience_help({ xp: fromVersions })}
				</p>
			</div>
			{#if before}
				<Checkbox
					small
					label={m.archive_epic_not_carried({
						investigator: investigatorName,
						campaign: campaignName(before.campaign.campaignCode)
					})}
					checked={step.deck.epicFresh === true}
					onChange={() =>
						databaseStore.setDeckEpicFresh(recordId, step!.deck.id, step!.deck.epicFresh !== true)}
				/>
			{/if}
		</div>
	{/if}
</Modal>
