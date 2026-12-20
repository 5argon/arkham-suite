<!--
@component
A value that a parameter has on cards, with how many. It goes to those cards, or can be switched on and
off, or only says that the value exists.
-->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import clsx from 'clsx';
	import * as m from '$lib/paraglide/messages.js';
	import { valueName } from '$lib/tag-explorer';

	interface Prop {
		value: string;
		cards?: number;
		href?: string;
		isOn?: boolean;
		onToggle?: () => void;
	}
	const { value, cards, href, isOn = false, onToggle }: Prop = $props();

	const look = $derived(
		clsx(
			'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-sm tabular-nums',
			(href || onToggle) && 'cursor-pointer hover:brightness-105 dark:hover:brightness-110',
			isOn
				? 'border-primary-700 bg-primary-700 text-primary-50 dark:border-primary-300 dark:bg-primary-300 dark:text-primary-950'
				: 'border-primary-300 bg-primary-50 text-primary-900 dark:border-primary-600 dark:bg-primary-800 dark:text-primary-100'
		)
	);
</script>

{#snippet inside()}
	<span class={clsx('font-medium', value === '' && 'italic')}>{valueName(value)}</span>
	{#if cards !== undefined}
		<span aria-hidden="true" class="inline-flex items-center gap-1 text-xs opacity-75">
			<span class="text-[0.85em]"><FaIcon icon={FaIconType.CardViewModeScans} /></span>{cards}
		</span>
		<span class="sr-only">{m.tool_tag_explorer_card_count({ count: cards })}</span>
	{/if}
{/snippet}

{#if onToggle}
	<button aria-pressed={isOn} class={look} onclick={onToggle} type="button">
		{@render inside()}
	</button>
{:else if href}
	<a aria-current={isOn ? 'true' : undefined} class={look} data-sveltekit-noscroll {href}
		>{@render inside()}</a
	>
{:else}
	<span class={look}>{@render inside()}</span>
{/if}
