<!-- @component Switches between a profile and its sub-profiles: a button each while they are few, else one that shows them all to choose from. -->
<script lang="ts">
	import { CardCircle, FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import PlayGroupIcon from '$lib/components/PlayGroupIcon.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from '../_primitives/HoverTip.svelte';
	import { HoverTipState } from '../_primitives/hover-tip.svelte';
	import type { SwitchableProfile } from './profile-context';
	import {
		PROFILE_BUTTONS,
		SWITCH_LABELLED,
		SWITCH_SQUARE_COMPACT,
		samePage,
		type ProfileSwitching
	} from './profile-switching.svelte';

	let {
		profiles,
		base,
		switching,
		compact = false
	}: {
		/** The profile itself, then its sub-profiles. */
		profiles: SwitchableProfile[];
		/** URL prefix of the profile that shows. */
		base: string;
		switching: ProfileSwitching;
		/** Its square button smaller on a phone, once the band sticks. */
		compact?: boolean;
	} = $props();

	const nameOf = (p: SwitchableProfile) => p.subject.name || m.common_unknown_profile();
	const hint = $derived(m.framework_page_select_sub_profile({ name: nameOf(profiles[0]) }));
	const tip = new HoverTipState();
</script>

{#if profiles.length <= PROFILE_BUTTONS}
	<div
		role="group"
		aria-label={m.framework_page_switch_profile()}
		class="border-primary-300 dark:border-primary-600 dark:bg-primary-950/40 flex max-w-full overflow-hidden rounded-xl border bg-white/70"
	>
		{#each profiles as p (p.subject.playerCode)}
			{@const card = p.subject.iconCardCode ? cardByCode(p.subject.iconCardCode) : undefined}
			{@const current = p.base === base}
			<a
				href={samePage(p, base)}
				data-sveltekit-reset="false"
				data-sveltekit-replacestate
				aria-current={current ? 'true' : undefined}
				onclick={switching.start}
				class="flex min-w-0 items-center gap-1.5 px-3 py-1 text-sm leading-tight {current
					? 'bg-secondary-500 dark:bg-secondary-600 text-white'
					: 'hover:bg-secondary-500/15 text-black dark:text-white'}"
			>
				{#if p.subject.kind === 'group'}
					<PlayGroupIcon size="xs" inherit />
				{:else if card}
					<CardCircle {card} size="xs" />
				{/if}
				<span class="flex min-w-0 flex-col">
					{#if p.subject.kind === 'group'}
						<span class="text-[0.6rem] leading-tight tracking-wide uppercase opacity-80"
							>{m.common_play_group()}</span
						>
					{/if}
					<span class="max-w-32 truncate">{nameOf(p)}</span>
				</span>
			</a>
		{/each}
	</div>
{:else}
	<button
		type="button"
		aria-haspopup="dialog"
		aria-label={hint}
		onclick={() => {
			tip.hide();
			switching.choosing = true;
		}}
		onmouseenter={(e) => tip.showText(hint, e)}
		onmouseleave={tip.hide}
		class="{compact
			? SWITCH_SQUARE_COMPACT
			: SWITCH_LABELLED} flex cursor-pointer items-center justify-center text-black dark:text-white"
	>
		<FaIcon icon={FaIconType.Swap} />
		{#if !compact}<span class="text-sm whitespace-nowrap">{m.framework_page_switch_profile()}</span
			>{/if}
	</button>
	<HoverTip {tip} />
{/if}
