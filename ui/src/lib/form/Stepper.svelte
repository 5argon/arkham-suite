<!--
@component
A "− n +" count: one bordered piece with the number between its two buttons. The number can also be
typed: it commits on Enter or leaving the box, clamped to [min, max], and Escape takes it back. With
`max` it stops there and shows "/max" (unless `hideMax`); a `goal` shows "/goal" and can be passed.
The number is dimmed while it sits at `min`, so counts that were set stand out from untouched ones.
-->
<script lang="ts">
	import clsx from 'clsx';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import * as m from '../paraglide/messages.js';

	interface Props {
		value: number;
		min?: number;
		max?: number;
		onChange: (value: number) => void;
		/** What is counted, read out by screen readers. */
		label?: string;
		/** Shorter, for tables. */
		small?: boolean;
		/** Stops at `max` without showing it, for a limit that isn't a goal. */
		hideMax?: boolean;
		/** Shown as "/goal" without stopping there, for a count to reach or beat. */
		goal?: number;
	}
	let {
		value,
		min = 0,
		max,
		onChange,
		label,
		small = false,
		hideMax = false,
		goal
	}: Props = $props();

	const atMin = $derived(value <= min);
	const atMax = $derived(max != null && value >= max);
	const outOf = $derived(goal ?? (hideMax ? undefined : max));

	/** What is being typed; null while the number shows the value. */
	let draft = $state<string | null>(null);
	const shown = $derived(draft ?? String(value));

	function commit() {
		if (draft === null) return;
		const n = parseInt(draft.trim(), 10);
		draft = null;
		if (Number.isNaN(n)) return;
		const clamped = Math.max(min, max != null ? Math.min(max, n) : n);
		if (clamped !== value) onChange(clamped);
	}
	function onKeydown(e: KeyboardEvent) {
		const input = e.currentTarget as HTMLInputElement;
		if (e.key === 'Enter') input.blur();
		else if (e.key === 'Escape') {
			draft = null;
			input.blur();
		}
	}

	const buttonClass = $derived(
		clsx(
			'text-primary-700 dark:text-primary-200 flex shrink-0 cursor-pointer items-center justify-center',
			'hover:bg-primary-200 active:bg-primary-300 dark:hover:bg-primary-700 dark:active:bg-primary-600',
			'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent dark:disabled:hover:bg-transparent',
			small ? 'w-6' : 'w-8'
		)
	);
</script>

<span
	role="group"
	aria-label={label}
	class={clsx(
		// Never squeezed by a flex parent: with overflow-hidden it would clip the + button.
		'border-primary-400 dark:border-primary-500 bg-primary-100 dark:bg-primary-800 inline-flex shrink-0 items-stretch overflow-hidden rounded border align-middle',
		small ? 'h-6' : 'h-8'
	)}
>
	<button
		type="button"
		class={buttonClass}
		aria-label={m.form_stepper_decrease()}
		disabled={atMin}
		onclick={() => onChange(value - 1)}
	>
		<FaIcon icon={FaIconType.Minus} class="text-[0.6rem]" />
	</button>
	<span
		class={clsx(
			'border-primary-300 dark:border-primary-600 focus-within:ring-secondary-500 flex items-center justify-center border-x bg-white/70 px-1 font-bold tabular-nums focus-within:ring-2 focus-within:ring-inset dark:bg-black/25',
			small ? 'min-w-6 text-xs' : 'min-w-8 text-sm',
			atMin && draft === null
				? 'text-primary-400 dark:text-primary-500'
				: 'text-black dark:text-white'
		)}
	>
		<input
			type="text"
			inputmode="numeric"
			aria-label={label}
			value={shown}
			style="width: {Math.max(1, shown.length)}ch"
			class="min-w-0 cursor-text border-0 bg-transparent p-0 text-center font-bold text-inherit outline-none"
			oninput={(e) => (draft = e.currentTarget.value)}
			onfocus={(e) => e.currentTarget.select()}
			onblur={commit}
			onkeydown={onKeydown}
		/>{#if outOf != null}<span class="text-primary-400 dark:text-primary-500 font-normal"
				>/{outOf}</span
			>{/if}
	</span>
	<button
		type="button"
		class={buttonClass}
		aria-label={m.form_stepper_increase()}
		disabled={atMax}
		onclick={() => onChange(value + 1)}
	>
		<FaIcon icon={FaIconType.Plus} class="text-[0.6rem]" />
	</button>
</span>
