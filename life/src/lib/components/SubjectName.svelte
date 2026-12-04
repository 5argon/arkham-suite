<!-- @component A player or a play group by name: the player's portrait, or the play group's mark, in front of it. `caption` spells out that it is a play group. -->
<script lang="ts">
	import { UserDisplay } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import PlayGroupIcon from '$lib/components/PlayGroupIcon.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { ProfileSubject } from '$lib/profile/profile-types';

	let {
		subject,
		size = 'sm',
		caption = false
	}: {
		subject: Pick<ProfileSubject, 'kind' | 'name' | 'iconCardCode'>;
		size?: 'xs' | 'sm';
		caption?: boolean;
	} = $props();

	const name = $derived(subject.name || m.common_unknown_profile());
</script>

{#if subject.kind === 'group'}
	<span class="inline-flex min-w-0 items-center gap-1.5">
		<PlayGroupIcon {size} />
		<span class="flex min-w-0 flex-col text-xs leading-tight">
			{#if caption}
				<span
					class="text-primary-500 dark:text-primary-400 text-[0.65rem] font-normal tracking-wide uppercase"
					>{m.common_play_group()}</span
				>
			{/if}
			<span class="text-primary-900 dark:text-primary-100 font-semibold">{name}</span>
		</span>
	</span>
{:else}
	<UserDisplay
		username={name}
		card={subject.iconCardCode ? (cardByCode(subject.iconCardCode) ?? null) : null}
		{size}
	/>
{/if}
