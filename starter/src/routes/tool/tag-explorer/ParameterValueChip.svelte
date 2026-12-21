<!--
@component
A value that a parameter has on cards, to switch on and off, with how many cards have it. One that would
find none can't be switched on.
-->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import clsx from 'clsx';
	import * as m from '$lib/paraglide/messages.js';
	import { valueName } from '$lib/tag-explorer';

	interface Prop {
		value: string;
		cards: number;
		isOn: boolean;
		onToggle: () => void;
	}
	const { value, cards, isOn, onToggle }: Prop = $props();
</script>

<button
	aria-pressed={isOn}
	class={clsx(
		'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-sm tabular-nums',
		'not-disabled:cursor-pointer not-disabled:hover:brightness-105 disabled:opacity-45 dark:not-disabled:hover:brightness-110',
		isOn
			? 'border-primary-700 bg-primary-700 text-primary-50 dark:border-primary-300 dark:bg-primary-300 dark:text-primary-950'
			: 'border-primary-300 bg-primary-50 text-primary-900 dark:border-primary-600 dark:bg-primary-800 dark:text-primary-100'
	)}
	disabled={cards === 0 && !isOn}
	onclick={onToggle}
	type="button"
>
	<span class={value === '' ? 'text-xs opacity-60' : 'font-medium'}>{valueName(value)}</span>
	<span aria-hidden="true" class="inline-flex items-center gap-1 text-xs opacity-75">
		<span class="text-[0.85em]"><FaIcon icon={FaIconType.CardViewModeScans} /></span>{cards}
	</span>
	<span class="sr-only">{m.tool_tag_explorer_card_count({ count: cards })}</span>
</button>
