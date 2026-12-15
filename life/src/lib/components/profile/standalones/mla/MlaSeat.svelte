<!-- @component One seat of an MLA team: the investigator's card square, hovering to its card line, and the player's name after their picture: the avatar of one of the profile's players, or a league competitor's picture from the league's site in a primary-coloured frame, with their name muted. With `onOpen` the card square opens the seat's deck. -->
<script lang="ts">
	import { ImageCircle, PersonAvatar } from '@5argon/arkham-life-ui';
	import type { MlaSeatPlayer } from '$lib/campaign/mla/mla-rounds';
	import { cardByCode } from '$lib/card-data';
	import { TipCardSquare, type HoverTipState } from '$lib/components/profile/_primitives';

	let {
		player,
		tip,
		onOpen
	}: {
		player: MlaSeatPlayer;
		tip: HoverTipState;
		/** Opens the seat's deck; unset for a seat with none. */
		onOpen?: () => void;
	} = $props();

	const card = $derived(cardByCode(player.investigator));
	const avatar = $derived(player.iconCardCode ? cardByCode(player.iconCardCode) : undefined);
	const competitor = $derived(!player.iconCardCode);
</script>

<span class="flex min-w-0 items-center gap-2">
	{#if card}<TipCardSquare {card} {tip} small onclick={onOpen} />{/if}
	<span class="flex min-w-0 items-center gap-1.5">
		{#if avatar}
			<span class="flex shrink-0"
				><PersonAvatar person={{ name: player.name, avatarCard: avatar }} size="xs" /></span
			>
		{:else if player.avatarUrl}
			<span class="flex shrink-0"
				><ImageCircle src={player.avatarUrl} alt={player.name} size="xs" /></span
			>
		{/if}
		<span
			class="truncate {competitor
				? 'text-primary-600 dark:text-primary-300'
				: 'text-black dark:text-white'}">{player.name}</span
		>
	</span>
</span>
