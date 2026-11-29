<!--
@component
The chips beside a record's title, as siblings for the caller's row: Draft, difficulty, player count
and the solo style.
-->
<script lang="ts">
	import { difficultyBadgeClass } from '$lib/components/campaign/campaign-identity';
	import { Chip, HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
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
<Chip class={difficultyBadgeClass[difficulty] ?? ''}>{difficultyLabel(difficulty)}</Chip>
{#if playerCount}
	{@const title = m.archive_player_count_title({ count: playerCount })}
	<span
		role="img"
		aria-label={title}
		class="inline-flex shrink-0"
		onmouseenter={(e) => tip.showText(title, e)}
		onmouseleave={tip.hide}
	>
		<Chip class="bg-primary-200 dark:bg-primary-700 text-primary-700 dark:text-primary-200">
			{m.archive_player_count_chip({ count: playerCount })}
		</Chip>
	</span>
{/if}
{#if solo}
	<Chip class="bg-secondary-100 dark:bg-secondary-900 text-secondary-800 dark:text-secondary-200">
		{solo}
	</Chip>
{/if}

<HoverTip {tip} />
