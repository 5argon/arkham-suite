<!--
@component
Toast notification at the top of the screen, in the site's colors: the message type shows in the
border and the icon only.
Rendered by <ToastHost> – do not use directly.
-->
<script lang="ts">
	import clsx from 'clsx';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import * as m from '../paraglide/messages.js';
	import type { ToastType } from './toast-context.svelte.js';

	interface Props {
		message: string;
		type: ToastType;
		visible: boolean;
		onDismiss: () => void;
	}

	const { message, type, visible, onDismiss }: Props = $props();

	const STYLE: Record<ToastType, { icon: FaIconType; border: string; tone: string }> = {
		success: {
			icon: FaIconType.NoticeSuccess,
			border: 'border-secondary-500 dark:border-secondary-600',
			tone: 'text-secondary-600 dark:text-secondary-400'
		},
		error: {
			icon: FaIconType.NoticeError,
			border: 'border-red-400 dark:border-red-500',
			tone: 'text-red-600 dark:text-red-400'
		},
		info: {
			icon: FaIconType.NoticeInfo,
			border: 'border-primary-400 dark:border-primary-500',
			tone: 'text-primary-500 dark:text-primary-400'
		}
	};
	const style = $derived(STYLE[type]);
</script>

<!-- The full-width row centers the toast: a box placed at `left: 50%` wraps at half the screen. -->
<div
	class={clsx(
		'pointer-events-none fixed inset-x-0 z-[200] flex justify-center px-4 transition-all duration-300',
		visible ? 'top-3 opacity-100' : '-top-20 opacity-0'
	)}
	role="status"
	aria-live="polite"
>
	<div
		class={clsx(
			'bg-primary-50 dark:bg-primary-900 text-primary-900 dark:text-primary-100 flex max-w-xl items-center gap-2 rounded border px-2.5 py-1 text-sm shadow-lg',
			style.border,
			visible && 'pointer-events-auto'
		)}
	>
		<FaIcon icon={style.icon} class={style.tone} />
		<span class="min-w-0">{message}</span>
		<button
			type="button"
			class="text-primary-500 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-100 cursor-pointer px-1 leading-none"
			onclick={onDismiss}
			aria-label={m.button_close()}
		>
			<FaIcon icon={FaIconType.Clear} />
		</button>
	</div>
</div>
