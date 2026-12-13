<!--
@component
Pick the play groups and players whose profiles go along in a player's or a play group's. Controlled:
the page owns the draft, and the modal is open while there is one.
-->
<script module lang="ts">
	export interface SubProfilesDraft {
		/** The player or play group they go along with. */
		playerCode: string;
		name: string;
		picked: string[];
	}
</script>

<script lang="ts">
	import { Button, Checkbox, Modal, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import ListRow from '$lib/components/ListRow.svelte';
	import SubjectName from '$lib/components/SubjectName.svelte';
	import SubjectNames from '$lib/components/SubjectNames.svelte';
	import type { LocalPlayer, LocalPlayGroup } from '$lib/database/document';

	interface Props {
		draft: SubProfilesDraft | null;
		roster: LocalPlayer[];
		groups: LocalPlayGroup[];
		onClose: () => void;
		onSubmit: (draft: SubProfilesDraft) => void;
	}
	let { draft = $bindable(), roster, groups, onClose, onSubmit }: Props = $props();

	const others = $derived(roster.filter((p) => p.playerCode !== draft?.playerCode));
	const otherGroups = $derived(groups.filter((g) => g.playerCode !== draft?.playerCode));
	/** Whether the sub-profiles go along with a play group's profile, not a player's. */
	const ofPlayGroup = $derived(groups.some((g) => g.playerCode === draft?.playerCode));
	const membersOf = (g: LocalPlayGroup) =>
		g.memberCodes.flatMap((playerCode) => {
			const member = roster.find((p) => p.playerCode === playerCode);
			return member ? [{ ...member, kind: 'player' as const }] : [];
		});

	function toggle(playerCode: string) {
		if (!draft) return;
		const picked = draft.picked;
		draft.picked = picked.includes(playerCode)
			? picked.filter((u) => u !== playerCode)
			: [...picked, playerCode];
	}
</script>

{#snippet check(playerCode: string, name: string)}
	<Checkbox
		label={name}
		hideLabel
		checked={!!draft?.picked.includes(playerCode)}
		onChange={() => toggle(playerCode)}
	/>
{/snippet}

<Modal
	isOpen={draft !== null}
	{onClose}
	title={draft ? m.players_sub_profiles_title({ name: draft.name }) : ''}
	maxWidth="md"
>
	{#if draft}
		<div class="flex flex-col gap-4 py-2">
			<p class="text-primary-700 dark:text-primary-200 text-sm">
				{ofPlayGroup
					? m.players_sub_profiles_description_play_group({ name: draft.name })
					: m.players_sub_profiles_description({ name: draft.name })}
			</p>
			{#if otherGroups.length}
				<section>
					<p class="text-primary-900 dark:text-primary-100 mb-1 text-sm font-semibold">
						{m.players_groups()}
					</p>
					<div class="flex flex-col gap-1">
						{#each otherGroups as g (g.playerCode)}
							<ListRow dense>
								{@render check(g.playerCode, g.name)}
								<div class="min-w-0">
									<SubjectName subject={{ kind: 'group', name: g.name, iconCardCode: null }} />
									<div class="mt-1 pl-9.5"><SubjectNames subjects={membersOf(g)} /></div>
								</div>
							</ListRow>
						{/each}
					</div>
				</section>
			{/if}
			{#if others.length}
				<section>
					<p class="text-primary-900 dark:text-primary-100 mb-1 text-sm font-semibold">
						{m.players_sub_profiles_players()}
					</p>
					<div class="flex flex-col gap-1">
						{#each others as p (p.playerCode)}
							<ListRow dense>
								{@render check(p.playerCode, p.name)}
								<UserDisplay
									username={p.name}
									card={cardByCode(p.iconCardCode) ?? null}
									size="sm"
								/>
							</ListRow>
						{/each}
					</div>
				</section>
			{/if}
			{#if !otherGroups.length && !others.length}
				<p class="text-primary-500 dark:text-primary-400 text-sm">
					{m.players_sub_profiles_empty()}
				</p>
			{/if}
		</div>
	{/if}
	{#snippet footer()}
		{#if draft}
			<div class="flex justify-end">
				<Button
					highlighted
					label={m.common_save()}
					onClick={() => draft && onSubmit({ ...draft })}
				/>
			</div>
		{/if}
	{/snippet}
</Modal>
