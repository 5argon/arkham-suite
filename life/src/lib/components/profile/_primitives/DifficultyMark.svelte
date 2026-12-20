<!-- @component A difficulty's symbol: Easy a circle, Standard a 4-pointed star, Hard a 5-pointed star, Expert an 8-pointed star. Drawn in the current text colour. -->
<script lang="ts" module>
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';

	function star(points: number, outer: number, inner: number): string {
		const out: string[] = [];
		for (let i = 0; i < points * 2; i++) {
			const r = i % 2 === 0 ? outer : inner;
			const a = (Math.PI * i) / points - Math.PI / 2;
			out.push(`${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`);
		}
		return out.join(' ');
	}

	const STARS: Partial<Record<Difficulty, string>> = {
		standard: star(4, 11, 3.6),
		hard: star(5, 11.5, 4.8),
		expert: star(8, 11.5, 6)
	};
</script>

<script lang="ts">
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';

	let { difficulty, class: className = 'size-4' }: { difficulty: Difficulty; class?: string } =
		$props();
</script>

<svg
	viewBox="0 0 24 24"
	class="shrink-0 {className}"
	role="img"
	aria-label={difficultyLabel(difficulty)}
>
	{#if STARS[difficulty]}
		<polygon points={STARS[difficulty]} fill="currentColor" />
	{:else}
		<circle cx="12" cy="12" r="7.5" fill="currentColor" />
	{/if}
</svg>
