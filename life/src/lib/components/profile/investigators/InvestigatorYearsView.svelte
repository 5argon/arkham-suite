<!-- @component The investigators played each year, newest year first, with first-time plays ringed. -->
<script lang="ts">
	import { cardByCode } from '$lib/card-data';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import type { CareerYear } from '$lib/profile/profile-types';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		InvestigatorPortrait,
		WidgetEmpty,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { years }: { years: CareerYear[] } = $props();

	const ctx = getProfileContext();
	const newestFirst = $derived([...years].reverse());
</script>

{#if years.length}
	<div class="divide-primary-100 dark:divide-primary-800/60 divide-y">
		{#each newestFirst as y (y.year)}
			{@const debuts = new Set(y.debuts)}
			<div
				class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:gap-4"
			>
				<div class="w-28 shrink-0">
					<p class="text-2xl leading-none font-bold text-black tabular-nums dark:text-white">
						{y.year}
					</p>
					<p class="text-primary-500 mt-1 text-xs">
						{m.investigators_years_summary({ decks: y.decks, debuts: y.debuts.length })}
					</p>
				</div>
				<div class="flex flex-wrap gap-2">
					{#each y.investigators as code (code)}
						{@const name = cardByCode(code)?.name ?? code}
						<InvestigatorPortrait
							{code}
							href="{ctx.base}/investigators/{investigatorSlug(code)}"
							size="h-10 w-10"
							marked={debuts.has(code)}
							title={debuts.has(code) ? m.investigators_years_debut({ name }) : name}
						/>
					{/each}
				</div>
			</div>
		{/each}
	</div>
	<WidgetNote>{m.investigators_years_note()}</WidgetNote>
{:else}
	<WidgetEmpty>{m.investigators_years_empty()}</WidgetEmpty>
{/if}
