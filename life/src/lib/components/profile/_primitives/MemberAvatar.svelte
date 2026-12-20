<!-- @component Whose deck it is, in a play group's profile: the member's avatar, hovering to their name. Nothing when the profile is one person's. -->
<script lang="ts">
	import { PersonAvatar } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import type { HoverTipState } from './hover-tip.svelte';

	let {
		member,
		tip
	}: {
		/** An index into the profile subject's `members`. */
		member: number | undefined;
		/** The widget's shared tooltip; render it once with `<HoverTip {tip} />`. */
		tip: HoverTipState;
	} = $props();

	const ctx = getProfileContext();
	const person = $derived(member === undefined ? undefined : ctx.payload?.subject.members[member]);
	const card = $derived(person?.iconCardCode ? cardByCode(person.iconCardCode) : undefined);
</script>

{#if person}
	<span
		role="img"
		aria-label={person.name}
		class="flex shrink-0 cursor-default"
		onmouseenter={(e) => tip.showText(person.name, e)}
		onmouseleave={tip.hide}
	>
		<PersonAvatar person={{ name: person.name, avatarCard: card }} size="xs" />
	</span>
{/if}
