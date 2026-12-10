<!-- @component The 26 alien glyphs by the scenario that decrypts them, lit once decrypted, their two achievements, and the plays that translated the most per difficulty. -->
<script lang="ts">
	import { TdcGlyphIcon } from '@5argon/arkham-icon';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { TDC_GLYPHS_BY_SCENARIO, type CampaignTdc } from '$lib/campaign/campaigns/tdc';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		IconTrack,
		SectionLabel,
		WidgetEmpty,
		type IconTrackItem
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: tdc, ctx }: CampaignWidgetProps<CampaignTdc> = $props();
	const ACHIEVEMENTS = ['alien_grad', 'alien_dropout'];

	const words = getCampaignLog('tdc')?.en.items ?? {};
	/** The glyph's slot letter: tdc_rune_a → A. */
	const letter = (id: string) => id.slice(-1).toUpperCase();

	const rows = $derived(
		TDC_GLYPHS_BY_SCENARIO.map(({ scenario, ids }) => ({
			scenario,
			label: scenarioName('tdc', scenario),
			progress: m.campaign_count_of({
				shown: tdc?.glyphs.byScenario[scenario] ?? 0,
				total: ids.length
			}),
			glyphs: ids.map((id): IconTrackItem & { id: string; lit: boolean } => {
				const lit = (tdc?.glyphs.collected[id] ?? 0) > 0;
				return { id, lit, tooltip: (lit && words[id]) || letter(id) };
			})
		}))
	);
</script>

{#if tdc?.glyphs.everCollected}
	<!-- The seven dive sites side by side where the row allows. -->
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-3 @xl:grid-cols-2 @4xl:grid-cols-4">
			{#each rows as r (r.scenario)}
				<div>
					<SectionLabel sub={r.progress}>{r.label}</SectionLabel>
					<IconTrack items={r.glyphs} size="0.95rem" cellWidth="2em" gap="0.25rem">
						{#snippet icon(g)}
							<span
								class="flex h-[2em] w-[2em] items-center justify-center rounded border {g.lit
									? 'border-secondary-400 bg-secondary-100 text-secondary-700 dark:bg-secondary-900 dark:text-secondary-300'
									: 'border-primary-200 text-primary-300 dark:border-primary-700 dark:text-primary-600'}"
								><span class="flex text-[1.3em]"><TdcGlyphIcon glyph={g.id} /></span></span
							>
						{/snippet}
					</IconTrack>
				</div>
			{/each}
		</div>
	</div>
	<div class="mt-4 space-y-4">
		<WidgetAchievements achievements={achievementsOf(ctx, ACHIEVEMENTS)} />
		<RankedPlaysTable
			top={tdc.glyphs.mostTranslated}
			heading={m.campaign_tdc_glyphs_most()}
			scoreLabel={m.campaign_tdc_glyphs_col()}
		/>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tdc_glyphs_empty()}</WidgetEmpty>
	<WidgetAchievements achievements={achievementsOf(ctx, ACHIEVEMENTS)} />
{/if}
