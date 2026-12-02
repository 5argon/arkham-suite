<!-- @component The most-played investigators as cards: portrait, decks, record (while campaigns show) and XP, each linking to the investigator's page. -->
<script lang="ts">
	import { getCardImagePath } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { recordText, winRateText } from '$lib/campaign/decks/play-record';
	import { BIG_NUMBER, PANEL, WidgetEmpty, classTone } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		careers,
		count,
		campaigns
	}: {
		careers: InvestigatorCareer[];
		count: number;
		/** Show what comes from campaign records (wins, endings); off while campaigns are hidden. */
		campaigns: boolean;
	} = $props();

	const ctx = getProfileContext();
	const top = $derived(careers.slice(0, count));
</script>

{#if top.length}
	<div class="@container">
		<div class="grid grid-cols-2 gap-3 @lg:grid-cols-3 @4xl:grid-cols-6">
			{#each top as c, i (c.code)}
				{@const card = cardByCode(c.code)}
				{@const tone = classTone(c.cls)}
				<a
					href="{ctx.base}/investigators/{investigatorSlug(c.code)}"
					class="{PANEL} bg-primary-50 dark:bg-primary-900/40 flex flex-col overflow-hidden hover:opacity-85"
				>
					<div class="{tone.border} relative aspect-[4/3] overflow-hidden border-b-4">
						<img
							src={getCardImagePath(c.code, 'square')}
							alt=""
							loading="lazy"
							class="absolute inset-0 h-full w-full object-cover object-top"
						/>
						<span
							class="bg-primary-900/80 absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-xs font-bold text-white tabular-nums"
						>
							{m.investigators_rank({ n: i + 1 })}
						</span>
					</div>
					<div class="flex flex-1 flex-col gap-1.5 p-2.5">
						<div>
							<p class="{tone.text} truncate leading-tight font-semibold">{card?.name ?? c.code}</p>
							<p class="text-primary-500 truncate text-xs">{card?.subname ?? ''}</p>
						</div>
						<dl class="mt-auto grid {campaigns ? 'grid-cols-3' : 'grid-cols-2'} gap-1 text-center">
							<div>
								<dd class={BIG_NUMBER.sm}>
									{c.decks}
								</dd>
								<dt class="text-primary-500 mt-0.5 text-[0.65rem]">
									{m.investigators_decks_unit({ count: c.decks })}
								</dt>
							</div>
							{#if campaigns}
								<div>
									<dd class={BIG_NUMBER.sm}>
										{winRateText(c.record)}
									</dd>
									<dt class="text-primary-500 mt-0.5 text-[0.65rem]">{recordText(c.record)}</dt>
								</div>
							{/if}
							<div>
								<dd class={BIG_NUMBER.sm}>
									{c.xp}
								</dd>
								<dt class="text-primary-500 mt-0.5 text-[0.65rem]">{m.investigators_xp_unit()}</dt>
							</div>
						</dl>
					</div>
				</a>
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
