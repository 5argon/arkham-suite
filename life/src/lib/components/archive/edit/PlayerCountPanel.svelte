<!--
@component
The player count a record counts as (Auto = participants, capped at 4) and, for a count of 1, True
Solo vs Multi-Handed, which the decks alone cannot tell apart. A record with one participant is always
1, so it has no count to pick.
-->
<script lang="ts">
	import { RadioButtons } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { type CampaignRecord, type PlayerCount } from '$lib/database/document';

	interface Props {
		record: CampaignRecord;
		/** The resolved count. */
		playerCount: number | null;
	}
	let { record, playerCount }: Props = $props();

	const setting = $derived<PlayerCount>(record.playerCount);
	const multiHanded = $derived(record.multiHanded ?? false);
	const choices: { value: PlayerCount; label: string }[] = [
		{ value: 'auto', label: m.archive_player_count_auto() },
		{ value: 1, label: '1' },
		{ value: 2, label: '2' },
		{ value: 3, label: '3' },
		{ value: 4, label: '4' },
		{ value: 'unspecified', label: m.archive_player_count_unspecified() }
	];
</script>

{#if record.participants.length !== 1}
	<div class="mt-4 max-w-xl">
		<RadioButtons
			label={m.archive_player_count()}
			helpHref="/guides/archive/players-and-decks#player-count"
			selectedValue={setting}
			onChange={(v) => databaseStore.updateRecordGeneral(record.id, { playerCount: v })}
			{choices}
		/>
		{#if setting === 'auto' && playerCount !== null}
			<p class="text-primary-500 dark:text-primary-400 mt-1 text-xs">
				{m.archive_player_count_auto_note({ count: playerCount })}
			</p>
		{/if}
	</div>
{/if}

{#if playerCount === 1}
	<div class="mt-4 max-w-xl">
		<RadioButtons
			label={m.archive_solo_style()}
			helpHref="/guides/archive/players-and-decks#solo-play"
			selectedValue={multiHanded ? 'multi' : 'true'}
			onChange={(v) => databaseStore.updateRecordGeneral(record.id, { multiHanded: v === 'multi' })}
			choices={[
				{ value: 'true', label: m.archive_filter_solo_true() },
				{ value: 'multi', label: m.archive_solo_multi_handed() }
			]}
		/>
	</div>
{/if}
