<!-- @component Everyone the database compiles a profile of: the owner, the other players and the play groups, each with what can be done with their profile. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { otherPlayers, type DatabaseDocument, type LocalPlayer } from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';
	import SubjectRow from './SubjectRow.svelte';

	interface Props {
		doc: DatabaseDocument;
		/** The buttons of a profile's row, given its player code. */
		actions: Snippet<[string]>;
	}
	let { doc, actions }: Props = $props();
</script>

{#snippet profileRow(playerCode: string)}
	{@const [subject, ...subProfiles] = databaseStore.profileSubjects(playerCode)}
	{#if subject}
		<SubjectRow {subject} {subProfiles} codeHint={m.profiles_player_code_hint()}>
			{#snippet actions()}{@render buttons(playerCode)}{/snippet}
		</SubjectRow>
	{/if}
{/snippet}

{#snippet buttons(playerCode: string)}{@render actions(playerCode)}{/snippet}

<SectionSeparator title={m.profiles_you()} />
<div class="mb-2">
	{@render profileRow(doc.owner.playerCode)}
</div>

{#if doc.players.length}
	<SectionSeparator title={m.profiles_other_players()} />
	<div class="mb-2 flex flex-col gap-2">
		<StarredPlayerList players={otherPlayers(doc)}>
			{#snippet row(p: LocalPlayer)}{@render profileRow(p.playerCode)}{/snippet}
		</StarredPlayerList>
	</div>
{/if}

{#if doc.playGroups.length}
	<SectionSeparator title={m.profiles_play_groups()} />
	<div class="mb-2 flex flex-col gap-2">
		{#each doc.playGroups as g (g.playerCode)}
			{@render profileRow(g.playerCode)}
		{/each}
	</div>
{/if}
