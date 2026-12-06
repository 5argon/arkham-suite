<!--
@component
Hands the toasts up to the root layout, which sits above `ToastHost` and so can't ask for them
itself. Place it inside `ToastHost`.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { getToastContext } from '@5argon/arkham-life-ui';

	let { onReady }: { onReady: (toast: ReturnType<typeof getToastContext>) => void } = $props();
	const toast = getToastContext();
	onMount(() => onReady(toast));
</script>
