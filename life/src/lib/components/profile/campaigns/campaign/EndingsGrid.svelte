<!-- @component A scenario's endings in one column, one line each: its face, its card when it has one, its name, the resolution it is and how many plays reached it. Unreached endings are dimmed. When the profile hides campaign outcomes, the faces become each ending's number and the lines go in book order; a standalone's endings (`scenarioVerdicts`) lose their faces when it hides scenario outcomes. -->
<script lang="ts" module>
	import type { EndingKind } from '$lib/campaign/outcomes/clear-status';
	import type { Tally } from '$lib/campaign/utils/tally';

	export interface Ending {
		/** The ending's log key, which numbers it when campaign outcomes are hidden. */
		key?: string;
		kind: EndingKind;
		label: string;
		/** The resolutions that are this ending, each drawn as a chip. */
		resolutions: string[];
		tally: Tally;
		/** Card art beside the name. */
		code?: string;
	}
</script>

<script lang="ts">
	import {
		CardThumb,
		COUNT_ACCENT,
		CountWithBreakdown,
		OutcomeFace,
		SectionLabel,
		UNREACHED
	} from '$lib/components/profile/_primitives';
	import { endingNumber } from '$lib/campaign/outcomes/ending-numbers';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import ResolutionChips from './ResolutionChips.svelte';

	let {
		endings,
		heading,
		campaignCode = null,
		scenarioVerdicts = false
	}: {
		endings: Ending[];
		heading?: string;
		/** The campaign the endings belong to, which numbers them. */
		campaignCode?: string | null;
		/** The faces are a scenario's win or loss (a standalone's), not a campaign's endings. */
		scenarioVerdicts?: boolean;
	} = $props();

	const outcomes = profileOutcomes();
	const showFaces = $derived(scenarioVerdicts ? outcomes.scenario : true);
	const numberOf = (e: Ending) =>
		(campaignCode && e.key && endingNumber(campaignCode, e.key)) || Number.MAX_SAFE_INTEGER;
	const shown = $derived(
		scenarioVerdicts || outcomes.campaign
			? endings
			: [...endings].sort((a, b) => numberOf(a) - numberOf(b))
	);
</script>

<div>
	{#if heading}<SectionLabel variant="heading" align="center">{heading}</SectionLabel>{/if}
	<div class="@container">
		<div class="mx-auto grid max-w-2xl grid-cols-1 gap-y-2">
			{#each shown as e (`${e.key ?? ''}|${e.label}|${e.resolutions.join()}`)}
				<div class="flex items-center gap-2 {e.tally.total > 0 ? '' : UNREACHED}">
					{#if showFaces}
						<OutcomeFace
							kind={e.kind}
							label={e.label}
							reached={e.tally.total > 0}
							ending={!scenarioVerdicts && campaignCode && e.key
								? { campaignCode, key: e.key }
								: null}
						/>
					{/if}
					{#if e.code}<CardThumb code={e.code} size="h-8 w-8" objectTop />{/if}
					<span class="min-w-0 flex-1 text-sm break-words text-black dark:text-white"
						>{e.label}</span
					>
					<ResolutionChips
						ids={e.resolutions}
						visited={new Set(e.tally.total > 0 ? e.resolutions : [])}
						tallies={Object.fromEntries(e.resolutions.map((r) => [r, e.tally]))}
					/>
					<CountWithBreakdown
						value="×{e.tally.total}"
						tally={e.tally}
						label={e.label}
						class="{COUNT_ACCENT} min-w-[2.5em] shrink-0 text-right font-semibold tabular-nums"
					/>
				</div>
			{/each}
		</div>
	</div>
</div>
