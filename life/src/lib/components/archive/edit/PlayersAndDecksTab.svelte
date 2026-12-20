<!--
@component
The Players & Decks tab: who played, the player count it counts as, and the decks, each with its
investigator's Earned Story Assets/Weaknesses box in a campaign with a log. Edits save at once.
An MLA run (in a build with Major League Arkham) checks them against its season's rules, its
player count follows its decks' players, and its investigators are picked from the season's.
-->
<script lang="ts">
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		isStandaloneRecord,
		resolvePlayerCount,
		type CampaignRecord
	} from '$lib/database/document';
	import { mlaInvestigatorCodes } from '$lib/campaign/mla/mla-rounds';
	import { majorLeagueArkham } from '$lib/features';
	import MlaRunChecks from './MlaRunChecks.svelte';
	import { resolvedParticipants } from '$lib/database/repository';
	import DecksPanel from './DecksPanel.svelte';
	import ParticipantsPanel from './ParticipantsPanel.svelte';
	import PlayerCountPanel from './PlayerCountPanel.svelte';
	import type { StoryLog } from './types';

	interface Props {
		record: CampaignRecord;
		/** Standalone archive: one deck without upgrades, and standalone wording. */
		isStandalone: boolean;
		/** The log the decks' Earned Story Assets/Weaknesses boxes are kept in; absent without boxes. */
		story?: StoryLog;
	}
	let { record, isStandalone, story }: Props = $props();

	const resolved = $derived(
		databaseStore.doc ? resolvedParticipants(databaseStore.doc, record) : { players: [], decks: [] }
	);
	const playerCount = $derived(resolvePlayerCount(record.playerCount, record.participants.length));
	const mlaRun = $derived(
		majorLeagueArkham && isStandaloneRecord(record) && record.majorLeagueArkham ? record : null
	);

	// Decks keep the order they had when the tab opened, so a deck doesn't jump away while its owner
	// is being changed; they sort by owner on the next visit. Decks added meanwhile follow, in the
	// order they were added.
	// svelte-ignore state_referenced_locally
	const openingOrder = new Map(resolved.decks.map((d, i) => [d.id, i]));
	const place = (id: string) =>
		openingOrder.get(id) ?? openingOrder.size + record.decks.findIndex((d) => d.id === id);
	const decks = $derived([...resolved.decks].sort((a, b) => place(a.id) - place(b.id)));
</script>

<div class="mt-4">
	{#if mlaRun}
		<MlaRunChecks record={mlaRun} />
	{/if}
	<ParticipantsPanel recordId={record.id} players={resolved.players} {isStandalone} />
	{#if !mlaRun}
		<PlayerCountPanel {record} {playerCount} />
	{/if}
	<DecksPanel
		recordId={record.id}
		{decks}
		players={resolved.players}
		singleDeck={isStandalone}
		showHands={playerCount === 1 && record.multiHanded === true}
		{story}
		investigatorChoices={mlaRun?.majorLeagueArkham
			? mlaInvestigatorCodes(mlaRun.majorLeagueArkham.season)
			: undefined}
	/>
</div>
