<!-- @component A difficulty's symbol on a dark coin, each harder difficulty a little more intense; hovers to the difficulty's name when given a `tip`. -->
<script lang="ts" module>
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';

	/** Each harder difficulty's mark a little more intense. */
	const MARK_TONE: Record<Difficulty, string> = {
		easy: 'text-amber-100',
		standard: 'text-amber-200',
		hard: 'text-amber-400',
		expert: 'text-orange-500'
	};
</script>

<script lang="ts">
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import DifficultyMark from './DifficultyMark.svelte';
	import type { HoverTipState } from './hover-tip.svelte';

	let {
		difficulty,
		size = 'size-5',
		tip
	}: {
		difficulty: Difficulty;
		/** Tailwind size classes. */
		size?: string;
		/** Shows the difficulty's name on hover. */
		tip?: HoverTipState;
	} = $props();
</script>

<span
	role="img"
	aria-label={difficultyLabel(difficulty)}
	class="flex shrink-0 items-center justify-center rounded-full bg-black/65 {size} {MARK_TONE[
		difficulty
	]} {tip ? 'cursor-default' : ''}"
	onmouseenter={tip ? (e) => tip.showText(difficultyLabel(difficulty), e) : undefined}
	onmouseleave={tip?.hide}
>
	<DifficultyMark {difficulty} class="size-[70%]" />
</span>
