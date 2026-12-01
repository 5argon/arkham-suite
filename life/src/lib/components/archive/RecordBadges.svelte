<!--
@component
The chips beside a record's title, as siblings for the caller's row: Draft, the difficulty (its coin
and name), player count and the solo style.
-->
<script lang="ts">
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
	import type { DifficultyTier } from '$lib/campaign/profile/profile-settings';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import {
		Chip,
		DifficultyCoin,
		HoverTip,
		HoverTipState
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		draft: boolean;
		difficulty: string;
		/** The resolved head count; none is shown when it is unspecified. */
		playerCount: number | null;
		/** "True Solo" / "Solo X-Handed", when the play is solo. */
		solo: string | null;
	}
	let { draft, difficulty, playerCount, solo }: Props = $props();

	const tip = new HoverTipState();
</script>

{#if draft}
	<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
		{m.archive_draft_badge()}
	</Chip>
{/if}
<Chip>
	<span class="inline-flex items-center gap-1">
		<DifficultyCoin tier={difficulty as DifficultyTier} size="size-4" />
		{difficultyLabel(difficulty)}
	</span>
</Chip>
<!-- A one-player play says so in its solo chip below. -->
{#if playerCount && playerCount > 1}
	<Chip class="bg-primary-200 dark:bg-primary-700 text-primary-700 dark:text-primary-200">
		<PlayerCount players={playerCount} {tip} />
	</Chip>
{/if}
{#if solo}
	<Chip class="bg-secondary-100 dark:bg-secondary-900 text-secondary-800 dark:text-secondary-200">
		{solo}
	</Chip>
{/if}

<HoverTip {tip} />
