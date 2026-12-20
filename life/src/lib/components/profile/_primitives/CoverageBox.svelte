<!-- @component A bordered box (PANEL) whose border can show the coverage award of the line inside that is its whole coverage (`UsedShare frames`). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { profileCoverageIndicators } from '$lib/components/profile/_framework/profile-awards';
	import { coverageRing, provideCoverageFrame } from './coverage-frame.svelte';
	import { PANEL } from './tones';

	let { class: klass = '', children }: { class?: string; children: Snippet } = $props();

	const coverage = provideCoverageFrame();
	const indicators = profileCoverageIndicators();
	const ring = $derived(coverageRing(coverage.award, indicators().border));
</script>

<div class="{PANEL} {klass} {ring}">{@render children()}</div>
