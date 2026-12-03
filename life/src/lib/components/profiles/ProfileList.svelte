<!-- @component Everyone the database compiles a profile of: the owner, the other players and the play groups, each with what can be done with their profile. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SectionSeparator, UserDisplay } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import ListRow from '$lib/components/ListRow.svelte';
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';
	import {
		otherPlayers,
		rosterByUid,
		type DatabaseDocument,
		type LocalPlayer
	} from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		doc: DatabaseDocument;
		/** The buttons of a profile's row, given its uid. */
		actions: Snippet<[string]>;
	}
	let { doc, actions }: Props = $props();

	const roster = $derived(rosterByUid(doc));
	const memberNames = (uids: string[]) => uids.map((u) => roster.get(u)?.name ?? '?').join(', ');

	const tip = new HoverTipState();
</script>

{#snippet uidAndActions(uid: string)}
	<span
		class="text-primary-500 dark:text-primary-400 font-mono text-xs"
		role="note"
		onmouseenter={(e) => tip.showText(m.framework_page_uid_hint(), e)}
		onmouseleave={tip.hide}>{uid}</span
	>
	<div class="ml-auto flex flex-wrap gap-2">
		{@render actions(uid)}
	</div>
{/snippet}

{#snippet playerRow(p: LocalPlayer)}
	<ListRow wrap>
		<UserDisplay username={p.name} card={cardByCode(p.iconCardCode) ?? null} size="sm" />
		{@render uidAndActions(p.uid)}
	</ListRow>
{/snippet}

<SectionSeparator title={m.framework_page_you()} />
<div class="mb-2">
	{@render playerRow(doc.owner)}
</div>

{#if doc.players.length}
	<SectionSeparator title={m.framework_page_other_players()} />
	<div class="mb-2 flex flex-col gap-2">
		<StarredPlayerList players={otherPlayers(doc)} row={playerRow} />
	</div>
{/if}

{#if doc.playGroups.length}
	<SectionSeparator title={m.framework_page_play_groups()} />
	<div class="mb-2 flex flex-col gap-2">
		{#each doc.playGroups as g (g.uid)}
			<ListRow wrap>
				<div class="flex flex-col">
					<span class="text-base font-semibold text-black dark:text-white">{g.name}</span>
					<span class="text-primary-500 dark:text-primary-400 text-xs">
						{g.memberUids.length ? memberNames(g.memberUids) : m.framework_page_no_members()}
					</span>
				</div>
				{@render uidAndActions(g.uid)}
			</ListRow>
		{/each}
	</div>
{/if}

<HoverTip {tip} />
