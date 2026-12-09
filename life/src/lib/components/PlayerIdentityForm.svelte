<!--
@component
Name + portrait picker with a live preview, for adding or editing a player or guest. `children`
are further fields, shown above the preview. Its modal's footer holds the button that saves it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { TextInput, UserDisplay } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import PlayerIconSelector from '$lib/components/PlayerIconSelector.svelte';

	interface Props {
		name: string;
		card: Card | null;
		nameLabel?: string;
		namePlaceholder?: string;
		/** Shown in the preview while the name is empty. */
		previewFallback?: string;
		children?: Snippet;
	}
	let {
		name = $bindable(),
		card = $bindable(),
		nameLabel = m.players_name(),
		namePlaceholder,
		previewFallback = m.players_name(),
		children
	}: Props = $props();
</script>

<div class="flex flex-col gap-3">
	<TextInput label={nameLabel} bind:value={name} placeholder={namePlaceholder} />
	<PlayerIconSelector bind:selectedCard={card} />
	{@render children?.()}
	<div>
		<p class="text-primary-900 dark:text-primary-100 mb-1 text-sm font-semibold">
			{m.players_preview()}
		</p>
		<UserDisplay username={name || previewFallback} {card} />
	</div>
</div>
