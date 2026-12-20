<!--
@component
The choices a standalone's Standalone Mode Instructions ask for, worded as printed: a pick or a
number each, with what the instructions say about them. A random one (a drawn token, a Time Marker) can be picked at random here, or
set to what came up at the table. Each saves as it changes.
-->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type {
		StandaloneChoiceView,
		StandalonePicks
	} from '$lib/campaign/standalones/standalone-setup';
	import { safeMarkup } from '$lib/profile/markup';
	import ExtraChoiceControl from '../ExtraChoiceControl.svelte';

	let {
		choices,
		picks,
		onPick
	}: {
		choices: StandaloneChoiceView[];
		picks: StandalonePicks;
		onPick: (id: string, value: string) => void;
	} = $props();

	function pickAtRandom(view: StandaloneChoiceView) {
		const options = view.choice.options ?? [];
		if (options.length)
			onPick(view.choice.id, options[Math.floor(Math.random() * options.length)].id);
	}
</script>

<div class="space-y-5">
	{#each choices as view (view.choice.id)}
		<div class="space-y-2">
			<ExtraChoiceControl
				choice={view.def}
				value={picks[view.choice.id] ?? ''}
				investigators={[]}
				onChange={(value) => onPick(view.choice.id, value)}
			/>
			{#if view.notes.length}
				<ul class="text-primary-500 list-disc space-y-0.5 pl-5 text-xs">
					{#each view.notes as note (note)}
						<!-- eslint-disable-next-line svelte/no-at-html-tags -- campaign-data text, escaped by safeMarkup -->
						<li>{@html safeMarkup(note)}</li>
					{/each}
				</ul>
			{/if}
			{#if view.choice.random}
				<Button
					label={m.archive_standalone_mode_random()}
					icon={FaIconType.Randomize}
					onClick={() => pickAtRandom(view)}
				/>
			{/if}
		</div>
	{/each}
</div>
