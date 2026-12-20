<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	// derbk's "Best-Laid Plans" deep-dives — the reference for engineering goals (Keys, the vote, routing).
	const links = [
		{
			label: m.tool_tsk_blp_the_scarlet_keys(),
			url: 'https://derbk.com/ancientevils/best-laid-plans-the-scarlet-keys/'
		},
		{
			label: m.tool_tsk_blp_the_keys_themselves(),
			url: 'https://derbk.com/ancientevils/the-actual-keys-of-the-scarlet-keys/'
		},
		{
			label: m.tool_tsk_blp_the_vote(),
			url: 'https://derbk.com/ancientevils/best-laid-plans-scarlet-politics/'
		},
		{
			label: m.tool_tsk_blp_traveling(),
			url: 'https://derbk.com/ancientevils/best-laid-plans-traveling-the-world/'
		}
	];
</script>

<div class="flex flex-wrap items-center gap-2">
	<span class="text-sm text-primary-500 dark:text-primary-400">{m.tool_tsk_strategy_guides()}</span>
	{#each links as l (l.url)}
		<Button label={l.label} onClick={l.url} icon={FaIconType.ExternalLink} newTab />
	{/each}
</div>
