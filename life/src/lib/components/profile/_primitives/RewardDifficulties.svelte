<!-- @component The difficulties a reward card was earned on, one line each with its play count and, when known and shown, the first date. -->
<script lang="ts">
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import * as m from '$lib/paraglide/messages.js';

	/** A difficulty's count, with its first date when known. */
	type DifficultyLine = { difficulty: string; plays: number; firstDate?: number | null };

	let {
		difficulties,
		align = 'center'
	}: { difficulties: DifficultyLine[]; align?: 'center' | 'left' } = $props();

	const dates = profileDates();
</script>

<ul class="flex flex-col gap-0.5 text-xs {align === 'center' ? 'items-center text-center' : ''}">
	{#each difficulties as d (d.difficulty)}
		<li>
			<span class="text-secondary-600 dark:text-secondary-400 font-semibold"
				>{m.shared_rewards_tier({
					difficulty: difficultyLabel(d.difficulty),
					plays: d.plays
				})}</span
			>
			{#if dates.shown && d.firstDate != null}
				<span class="text-primary-500">
					· {m.shared_rewards_tier_first({ date: dates.text(d.firstDate) })}</span
				>
			{/if}
		</li>
	{/each}
</ul>
