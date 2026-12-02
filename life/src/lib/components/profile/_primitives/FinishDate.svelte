<!-- @component A play's finish date, short and muted, or a dash when unrecorded; nothing when the profile's dates are stripped. -->
<script lang="ts">
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';

	let { ms, class: cls = '' }: { ms: number | null | undefined; class?: string } = $props();

	const dates = profileDates();
</script>

{#if dates.shown}
	<span class="text-primary-400 whitespace-nowrap tabular-nums {cls}">{dates.text(ms)}</span>
{/if}
