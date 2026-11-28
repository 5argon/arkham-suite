<!-- @component The cards the decks exiled, with the copies lost. -->
<script lang="ts">
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';
	import CardCountList from './CardCountList.svelte';

	let { exiled }: { exiled: ProfilePayload['exiled'] } = $props();
</script>

<CardCountList items={exiled} empty={m.cards_exiled_empty()}>
	{#snippet figure(e)}
		{m.cards_exiled_copies({ count: e.copies })}
	{/snippet}
</CardCountList>
