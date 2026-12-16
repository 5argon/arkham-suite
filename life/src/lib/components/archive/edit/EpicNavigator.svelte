<!-- @component Where a campaign stands in its Epic Campaign: each campaign's icon in order, the one open lit and the others dimmed links to theirs. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import type { CampaignRecord } from '$lib/database/document';
	import { campaignName } from '$lib/database/record-names';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';

	let {
		campaigns,
		currentId
	}: {
		/** The Epic Campaign's campaigns, in order. */
		campaigns: readonly CampaignRecord[];
		/** The campaign open in the editor. */
		currentId: string;
	} = $props();

	const at = $derived(campaigns.findIndex((c) => c.id === currentId));

	function detail(c: CampaignRecord, i: number): string {
		const name = c.campaignCode ? campaignName(c.campaignCode) : m.archive_campaign_unspecified();
		const date = c.finishDate ? ` · ${formatFinishDate(c.finishDate)}` : '';
		return `${name} · ${m.archive_epic_position({ n: i + 1, count: campaigns.length })} · ${difficultyLabel(c.difficulty)}${date}`;
	}
</script>

{#snippet icon(c: CampaignRecord)}
	{#if c.campaignCode}
		<CampaignBadge campaignCode={c.campaignCode} />
	{:else}
		<span
			class="flex size-7 items-center justify-center rounded-full bg-black/60 text-sm text-white ring-1 ring-white/40 ring-inset"
			>?</span
		>
	{/if}
{/snippet}

<nav
	aria-label={m.archive_epic_campaign()}
	class="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2"
>
	<span
		class="text-secondary-700 dark:text-secondary-300 flex items-center gap-1.5 text-sm font-semibold"
	>
		<FaIcon icon={FaIconType.EpicCampaignMode} />
		{m.archive_epic_position({ n: at + 1, count: campaigns.length })}
	</span>
	<ol class="flex flex-wrap items-center gap-y-2">
		{#each campaigns as c, i (c.id)}
			<li class="flex items-center">
				{#if i > 0}
					<span class="bg-primary-400 dark:bg-primary-500 mx-1 h-0.5 w-3" aria-hidden="true"></span>
				{/if}
				{#if c.id === currentId}
					<span
						class="ring-secondary-500 dark:ring-secondary-400 ring-offset-primary-100 dark:ring-offset-primary-900 rounded-full ring-2 ring-offset-2"
						aria-current="step"
						title={detail(c, i)}
					>
						{@render icon(c)}
					</span>
				{:else}
					<a
						href="/archive/edit?id={c.id}"
						class="rounded-full opacity-40 grayscale hover:opacity-100 hover:grayscale-0 focus-visible:opacity-100 focus-visible:grayscale-0"
						aria-label={detail(c, i)}
						title={detail(c, i)}
					>
						{@render icon(c)}
					</a>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
