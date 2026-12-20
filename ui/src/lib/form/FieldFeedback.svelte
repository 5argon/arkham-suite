<!--
@component
The message under a text field: one line, growing for a longer message. Without a message it only
keeps the space.
-->
<script lang="ts" module>
	export interface Feedback {
		type: 'info' | 'error' | 'success';
		/** `undefined` hides the box, but still keeps the space reserved. */
		message?: string;
	}
</script>

<script lang="ts">
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';

	const { feedback }: { feedback: Feedback } = $props();
</script>

<div
	class={[
		'bg-primary-950/80 dark:bg-primary-950/70 mt-1 flex min-h-6 w-full max-w-xl items-start rounded px-2 py-1 text-xs',
		{ info: 'text-white', error: 'text-red-300', success: 'text-green-300' }[feedback.type],
		feedback.message === undefined && 'invisible'
	]}
>
	{#if feedback.type !== 'info'}
		<span class="shrink-0">
			<FaIcon
				icon={feedback.type === 'error' ? FaIconType.NoticeError : FaIconType.NoticeSuccess}
			/>
		</span>
	{/if}
	<span class="ml-1">{feedback.message}</span>
</div>
