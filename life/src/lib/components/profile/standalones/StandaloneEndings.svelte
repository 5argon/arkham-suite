<!-- @component A standalone scenario's endings, each worded as the Campaign Log records it (its resolution's name when it records nothing): its face, resolution and how many plays reached it; a challenge scenario's then how often its advanced cards were taken. -->
<script lang="ts">
	import type { StandaloneRules } from '$lib/campaign/standalones/rules';
	import type { Tally } from '$lib/campaign/utils/tally';
	import { emptyTally } from '$lib/campaign/utils/tally';
	import { SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import EndingsGrid from '$lib/components/profile/campaigns/campaign/EndingsGrid.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { endingText } from '$lib/campaign/standalones/resolution-text';
	import type { Challenge, ChallengeBlob } from '$lib/campaign/standalones/side/challenges';
	import ChallengeAdvanced from './side/ChallengeAdvanced.svelte';

	let {
		rules,
		tallies,
		challenge = null,
		challengeBlob = null
	}: {
		rules: StandaloneRules | null;
		tallies: Record<string, Tally> | null;
		/** A challenge scenario's, whose advanced cards follow the endings. */
		challenge?: Challenge | null;
		challengeBlob?: ChallengeBlob | null;
	} = $props();

	const endings = $derived(
		(rules?.endings ?? []).map((r) => ({
			kind: r.kind,
			label: rules ? endingText('side', rules.scenario, r) : '',
			resolutions: r.resolutions.slice(0, 1),
			tally: tallies?.[r.id] ?? emptyTally()
		}))
	);
</script>

{#if endings.length}
	<EndingsGrid {endings} scenarioVerdicts />
	{#if challenge}
		<div class="border-primary-200 dark:border-primary-700 mt-4 border-t pt-4">
			<SectionLabel variant="heading" align="center">{m.widget_challenge_advanced()}</SectionLabel>
			<ChallengeAdvanced {challenge} blob={challengeBlob} />
		</div>
	{/if}
{:else}
	<WidgetEmpty>{m.standalones_endings_empty()}</WidgetEmpty>
{/if}
