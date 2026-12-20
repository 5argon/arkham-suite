<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import {
		Button,
		MarginFull,
		MarginText,
		PageLead,
		SectionSeparator,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import { COTERIE_ATTEMPT_PREFIX, simulatePlan, type PlanStep } from '@5argon/arkham-tsk-solver';
	import { m as stringMessages } from '@5argon/arkham-string';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import AchievementsEarned from '../AchievementsEarned.svelte';
	import ChaosTrail from '../ChaosTrail.svelte';
	import FinaleInsights from '../FinaleInsights.svelte';
	import PlanSummary from '../PlanSummary.svelte';
	import StepDisplay from '../StepDisplay.svelte';
	import StrategyLinks from '../StrategyLinks.svelte';
	import TskMap from '../TskMap.svelte';
	import { encodeState, decodeState } from '../codec';

	let revealed = $state(false);
	let plan = $state<PlanStep[]>([]);
	let assertions = $state<string[]>([]);
	let routeName = $state('');
	let routeDescription = $state('');
	let pending: string | null = null;
	let copied = $state(false);
	let valid = $state(true);

	const trajectory = $derived(
		simulatePlan({
			steps: $state.snapshot(plan) as PlanStep[],
			assertions: $state.snapshot(assertions) as string[]
		})
	);
	const coterieAttempt = $derived(
		assertions
			.find((a) => a.startsWith(COTERIE_ATTEMPT_PREFIX))
			?.slice(COTERIE_ATTEMPT_PREFIX.length) ?? ''
	);
	const encoded = $derived(
		encodeState({
			plan: $state.snapshot(plan) as PlanStep[],
			assertions: $state.snapshot(assertions) as string[],
			name: routeName || undefined,
			description: routeDescription || undefined
		})
	);

	afterNavigate(() => {
		const enc = new URLSearchParams(page.url.search).get('p');
		if (!enc) {
			valid = false;
			return;
		}
		if (!revealed) {
			pending = enc;
			return;
		}
		load(enc);
	});

	function load(enc: string) {
		const st = decodeState(enc);
		if (!st) {
			valid = false;
			return;
		}
		plan = st.plan;
		assertions = st.assertions ?? [];
		routeName = st.name ?? '';
		routeDescription = st.description ?? '';
		valid = true;
	}
	function reveal() {
		revealed = true;
		const e = pending;
		pending = null;
		if (e) load(e);
	}
	function edit() {
		goto(resolve(`/tool/tsk?p=${encoded}`));
	}
</script>

<OpenGraph
	description={m.tool_tsk_view_description()}
	image="image/resource/tskdoc.webp"
	title={m.tool_tsk_view_title()}
	url="/tool/tsk/view"
/>

{#if !revealed}
	<MarginText>
		<div
			class="mx-auto mt-10 max-w-2xl rounded-lg border-2 border-survivor-400 dark:border-survivor-700 p-8 text-center"
		>
			<div class="text-3xl text-survivor-700 dark:text-survivor-300 mb-4">
				⚠ {m.tool_tsk_heavy_spoiler_warning()}
			</div>
			<TextParagraph>
				{m.tool_tsk_view_spoiler_before_campaign()}
				<i>{stringMessages.campaignNameTheScarletKeys()}</i
				>{m.tool_tsk_view_spoiler_after_campaign()}
			</TextParagraph>
			<div class="mt-6">
				<Button label={m.tool_tsk_reveal_plan()} onClick={reveal} highlighted />
			</div>
		</div>
	</MarginText>
{:else}
	<MarginFull>
		<PageLead title={m.tool_tsk_view_title()} description={m.tool_tsk_view_lead()} />
	</MarginFull>

	<MarginText>
		{#if !valid}
			<p class="text-survivor-700 dark:text-survivor-300">{m.tool_tsk_view_invalid()}</p>
		{:else}
			<div class="mb-3 flex justify-end gap-2">
				<Button label={m.tool_tsk_edit_this_plan()} onClick={edit} highlighted />
				<Button
					label={copied ? m.tool_tsk_link_copied() : m.tool_tsk_copy_link()}
					onClick={async () => {
						try {
							await navigator.clipboard.writeText(
								`https://arkham-starter.com/tool/tsk/view?p=${encoded}`
							);
							copied = true;
							setTimeout(() => (copied = false), 1800);
						} catch {
							copied = false;
						}
					}}
				/>
			</div>

			<div class="mb-3"><StrategyLinks /></div>

			{#if routeName || routeDescription}
				<div class="mb-4 rounded-lg border border-primary-200 dark:border-primary-800 p-3">
					{#if routeName}<div class="text-lg text-primary-900 dark:text-primary-100">
							{routeName}
						</div>{/if}
					{#if routeDescription}<p
							class="mt-1 whitespace-pre-wrap text-sm text-primary-700 dark:text-primary-300"
						>
							{routeDescription}
						</p>{/if}
				</div>
			{/if}

			<PlanSummary {trajectory} />

			<div class="mt-3"><TskMap {trajectory} /></div>

			<ol class="my-4 flex flex-col">
				{#each trajectory.steps as step, i (i)}
					<StepDisplay {step} finalState={trajectory.finalState} />
				{/each}
			</ol>

			<SectionSeparator title={m.tool_tsk_chaos_bag_trail()} />
			<p class="mb-2 text-xs italic text-primary-400">{m.tool_tsk_chaos_bag_trail_help()}</p>
			<div class="mb-4"><ChaosTrail {trajectory} /></div>

			<SectionSeparator title={m.tool_tsk_achievements()} />
			<div class="mb-4"><AchievementsEarned {trajectory} /></div>

			<SectionSeparator title="The Congress of the Keys" />
			<div class="mb-4"><FinaleInsights {trajectory} attempt={coterieAttempt} /></div>
		{/if}
	</MarginText>
{/if}
