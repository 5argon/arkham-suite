<!-- @component A profile and its sub-profiles in a modal, to choose which to see. Outside the navigation band's sticky row, whose layer would hold it under the title bar. -->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';
	import SubjectName from '$lib/components/SubjectName.svelte';
	import SubjectNames from '$lib/components/SubjectNames.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import SectionLabel from '../_primitives/SectionLabel.svelte';
	import type { SwitchableProfile } from './profile-context';
	import { samePage, type ProfileSwitching } from './profile-switching.svelte';

	let {
		profiles,
		base,
		switching
	}: {
		/** The profile itself, then its sub-profiles. */
		profiles: SwitchableProfile[];
		/** URL prefix of the profile that shows. */
		base: string;
		switching: ProfileSwitching;
	} = $props();

	const groups = $derived(profiles.slice(1).filter((p) => p.subject.kind === 'group'));
	const players = $derived(profiles.slice(1).filter((p) => p.subject.kind !== 'group'));
</script>

{#snippet choice(p: SwitchableProfile)}
	{@const current = p.base === base}
	<a
		href={samePage(p, base)}
		data-sveltekit-reset="false"
		data-sveltekit-replacestate
		aria-current={current ? 'true' : undefined}
		onclick={switching.start}
		class="flex flex-col justify-center gap-2 rounded-lg border px-4 py-3 {current
			? 'border-secondary-500 bg-secondary-500/15 ring-secondary-500 ring-1'
			: 'border-primary-300 hover:border-secondary-500 dark:border-primary-600 dark:bg-primary-950/40 dark:hover:border-secondary-400 bg-white/70'}"
	>
		<SubjectName subject={p.subject} caption />
		{#if p.subject.kind === 'group'}
			<div class="pl-9.5">
				<SubjectNames
					subjects={p.subject.members.map((x) => ({ ...x, kind: 'player' as const }))}
				/>
			</div>
		{/if}
	</a>
{/snippet}

{#snippet section(title: string, list: SwitchableProfile[])}
	{#if list.length}
		<section>
			<SectionLabel variant="heading">{title}</SectionLabel>
			<div class="grid grid-cols-1 gap-3 {list.length > 1 ? 'sm:grid-cols-2' : ''}">
				{#each list as p (p.subject.playerCode)}
					{@render choice(p)}
				{/each}
			</div>
		</section>
	{/if}
{/snippet}

<Modal
	isOpen={switching.choosing}
	onClose={() => (switching.choosing = false)}
	maxWidth="lg"
	title={m.framework_page_switch_profile()}
>
	<div class="space-y-5">
		{@render choice(profiles[0])}
		{@render section(m.profiles_play_groups(), groups)}
		{@render section(m.players_sub_profiles_players(), players)}
	</div>
</Modal>
