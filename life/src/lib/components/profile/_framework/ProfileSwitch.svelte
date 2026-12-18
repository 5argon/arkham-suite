<!-- @component The button that opens a profile and its sub-profiles to choose from. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from '../_primitives/HoverTip.svelte';
	import { HoverTipState } from '../_primitives/hover-tip.svelte';
	import type { SwitchableProfile } from './profile-context';
	import {
		SWITCH_LABELLED,
		SWITCH_SQUARE_COMPACT,
		type ProfileSwitching
	} from './profile-switching.svelte';

	let {
		profiles,
		switching,
		compact = false
	}: {
		/** The profile itself, then its sub-profiles. */
		profiles: SwitchableProfile[];
		switching: ProfileSwitching;
		/** A smaller square without its name, once the band sticks. */
		compact?: boolean;
	} = $props();

	const nameOf = (p: SwitchableProfile) => p.subject.name || m.common_unknown_profile();
	const hint = $derived(m.framework_page_select_sub_profile({ name: nameOf(profiles[0]) }));
	const tip = new HoverTipState();
</script>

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
