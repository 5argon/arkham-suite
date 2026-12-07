<!-- @component A player or a play group in a list: their name and player code in columns that line up from row to row, under them a group's members or a player's sub-profiles, and what can be done with them. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import ListRow from '$lib/components/ListRow.svelte';
	import SubjectName from '$lib/components/SubjectName.svelte';
	import SubjectNames from '$lib/components/SubjectNames.svelte';
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import SubProfiles from './SubProfiles.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { ProfileSubject } from '$lib/profile/profile-types';

	let {
		subject,
		subProfiles = [],
		codeHint = null,
		note,
		actions
	}: {
		subject: ProfileSubject;
		subProfiles?: ProfileSubject[];
		/** What hovering the player code says. */
		codeHint?: string | null;
		/** After the player code. */
		note?: Snippet;
		actions: Snippet;
	} = $props();

	const members = $derived(subject.members.map((x) => ({ ...x, kind: 'player' as const })));
	const tip = new HoverTipState();
</script>

<ListRow wrap>
	<div class="min-w-0 flex-1 basis-72">
		<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
			<div class="w-48 min-w-0"><SubjectName {subject} /></div>
			<span
				class="text-primary-600 dark:text-primary-300 font-mono text-sm"
				role="note"
				onmouseenter={(e) => codeHint && tip.showText(codeHint, e)}
				onmouseleave={tip.hide}>{subject.playerCode}</span
			>
			{@render note?.()}
		</div>
		{#if subject.kind === 'group'}
			<div class="text-primary-500 dark:text-primary-400 mt-1 pl-9.5 text-xs">
				{#if members.length}
					<SubjectNames subjects={members} />
				{:else}
					{m.players_group_no_members()}
				{/if}
			</div>
		{:else if subProfiles.length}
			<div class="mt-1 pl-9.5"><SubProfiles subjects={subProfiles} /></div>
		{/if}
	</div>
	<div class="ml-auto flex flex-wrap gap-2">{@render actions()}</div>
</ListRow>
<HoverTip {tip} />
