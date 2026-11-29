<!-- @component An achievement's trophy, gold when earned, with how often it was earned when more than once. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { COUNT_ACCENT } from './tones';

	let { earned, count = 0 }: { earned: boolean; count?: number } = $props();
</script>

<span
	class={earned ? 'text-yellow-500 dark:text-yellow-400' : 'text-primary-300 dark:text-primary-600'}
>
	<FaIcon icon={FaIconType.Achievement} />
</span>
{#if count > 1}
	<span class="{COUNT_ACCENT} text-xs font-semibold tabular-nums">×{count}</span>
{/if}
