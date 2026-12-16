<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button, MarginFull, MarginText, PageLead, SectionSeparator, TextParagraph } from '@5argon/arkham-life-ui';
	import { COTERIE_ATTEMPT_PREFIX, coterieAttemptAssertion, initialState, simulatePlan, type CoterieAttempt, type PlanStep } from '@5argon/arkham-tsk-solver';
	import { m as stringMessages } from '@5argon/arkham-string';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import AchievementsEarned from './AchievementsEarned.svelte';
	import ChaosTrail from './ChaosTrail.svelte';
	import FinaleInsights from './FinaleInsights.svelte';
	import PlanSummary from './PlanSummary.svelte';
	import StepForm from './StepForm.svelte';
	import StrategyLinks from './StrategyLinks.svelte';
	import TskMap from './TskMap.svelte';
	import { defaultFinaleStep, defaultFoundationStep, defaultMiddleStep, defaultPrologueStep, FOUNDATION_FILE, withOpening } from './helpers';
	import { decodeState, encodeState } from './codec';

	interface Entry {
		id: number;
		step: PlanStep;
	}
	let nextId = 1;
	// The opening is fixed: Riddles and Rain → The Foundation interlude (both pinned), and Congress closes.
	const seed = (): Entry[] => [
		{ id: nextId++, step: defaultPrologueStep() },
		{ id: nextId++, step: defaultFoundationStep() },
		{ id: nextId++, step: defaultFinaleStep() },
	];

	let revealed = $state(false);
	// The plan always opens with Riddles and Rain (pinned first) and ends with Congress (pinned last).
	let entries = $state<Entry[]>(seed());
	// Author-supplied title + description for the route, carried in the share link.
	let routeName = $state('');
	let routeDescription = $state('');
	// Whether Desi turned out real or an impostor — a board outcome the plan can't derive, but it
	// decides her finale vote. '' = leave to the default (she votes against you unless in your debt + real).
	let desi = $state('');
	// The "you may overthrow / join" choice at the Congress (only matters when the coalition is in place).
	let coterieAttempt = $state('');
	let pending: string | null = null;
	let copied = $state(false);

	const plan = $derived<PlanStep[]>(entries.map((e) => e.step));
	const assertions = $derived<string[]>([...(desi ? [desi] : []), ...(coterieAttempt ? [coterieAttemptAssertion(coterieAttempt as CoterieAttempt)] : [])]);
	const trajectory = $derived(simulatePlan({ steps: $state.snapshot(plan) as PlanStep[], assertions: $state.snapshot(assertions) as string[] }));

	const lastIndex = $derived(entries.length - 1);
	// Index 0 = Riddles and Rain, index 1 = the pinned Foundation interlude (rendered fixed, no picker), last = finale.
	const roleOf = (i: number): 'prologue' | 'middle' | 'finale' => (i === 0 ? 'prologue' : i === lastIndex ? 'finale' : entries[i]!.step.fileCode === FOUNDATION_FILE ? 'prologue' : 'middle');
	const fromStateAt = (i: number) => (i === 0 ? initialState() : trajectory.steps[i - 1]!.stateAfter);
	const encodedNow = $derived(encodeState({ plan: $state.snapshot(plan) as PlanStep[], assertions: $state.snapshot(assertions) as string[], name: routeName.trim() || undefined, description: routeDescription.trim() || undefined }));

	afterNavigate(() => {
		const enc = new URLSearchParams(page.url.search).get('p');
		if (!enc) return;
		if (!revealed) {
			pending = enc;
			return;
		}
		load(enc);
	});

	function load(enc: string) {
		const st = decodeState(enc);
		if (!st) return;
		// Normalize so the fixed opening (prologue + Foundation) is always present and pinned at the front.
		const steps = withOpening(st.plan.length ? st.plan : [defaultFinaleStep()]);
		entries = steps.map((step) => ({ id: nextId++, step }));
		desi = (st.assertions ?? []).find((a) => a === 'desiReal' || a === 'desiImpostor') ?? '';
		const att = (st.assertions ?? []).find((a) => a.startsWith(COTERIE_ATTEMPT_PREFIX));
		coterieAttempt = att ? att.slice(COTERIE_ATTEMPT_PREFIX.length) : '';
		routeName = st.name ?? '';
		routeDescription = st.description ?? '';
	}
	function reveal() {
		revealed = true;
		const e = pending;
		pending = null;
		if (e) load(e);
	}

	function addStep() {
		// Insert a new middle just before the pinned finale, departing from the last middle's state.
		const before = trajectory.steps[entries.length - 2]?.stateAfter ?? initialState();
		const mid: Entry = { id: nextId++, step: defaultMiddleStep(before) };
		entries = [...entries.slice(0, lastIndex), mid, ...entries.slice(lastIndex)];
	}
	function updateStep(id: number, step: PlanStep) {
		entries = entries.map((e) => (e.id === id ? { ...e, step } : e));
	}
	function removeStep(id: number) {
		entries = entries.filter((e) => e.id !== id);
	}
	function moveStep(id: number, dir: -1 | 1) {
		const i = entries.findIndex((e) => e.id === id);
		const j = i + dir;
		// Middles only; the prologue (0), Foundation (1), and finale (lastIndex) stay pinned.
		if (i <= 1 || i >= lastIndex || j < 2 || j > lastIndex - 1) return;
		const next = [...entries];
		[next[i], next[j]] = [next[j]!, next[i]!];
		entries = next;
	}

	async function share() {
		try {
			await navigator.clipboard.writeText(`https://arkham-starter.com/tool/tsk/view?p=${encodedNow}`);
			copied = true;
			setTimeout(() => (copied = false), 1800);
		} catch {
			copied = false;
		}
	}
	function preview() {
		goto(resolve(`/tool/tsk/view?p=${encodedNow}`));
	}
</script>

<OpenGraph
	description={m.tool_tsk_description()}
	image="image/resource/tskdoc.webp"
	title={m.tool_tsk_title()}
	url="/tool/tsk"
/>

{#if !revealed}
	<MarginText>
		<div class="mx-auto mt-10 max-w-2xl rounded-lg border-2 border-survivor-400 dark:border-survivor-700 p-8 text-center">
			<div class="font-heading text-3xl text-survivor-700 dark:text-survivor-300 mb-4">⚠ {m.tool_tsk_heavy_spoiler_warning()}</div>
			<TextParagraph>
				{m.tool_tsk_spoiler_planner_before_campaign()} <i>{stringMessages.campaignNameTheScarletKeys()}</i> {m.tool_tsk_spoiler_planner_after_campaign()}
			</TextParagraph>
			<TextParagraph>
				{m.tool_tsk_spoiler_reveals_before_replays()} <b>{m.tool_tsk_spoiler_reveals_replays()}</b>{m.tool_tsk_spoiler_reveals_after_replays()}
			</TextParagraph>
			<div class="mt-6">
				<Button label={m.tool_tsk_reveal_planner()} onClick={reveal} highlighted />
			</div>
		</div>
	</MarginText>
{:else}
	<MarginFull>
		<PageLead
			title={m.tool_tsk_title()}
			description={m.tool_tsk_lead()}
		/>
	</MarginFull>

	<MarginText>
		<div class="mb-3 flex justify-end gap-2">
			<Button label={m.tool_tsk_preview_read_only()} onClick={preview} />
			<Button label={copied ? m.tool_tsk_link_copied() : m.tool_tsk_share_plan_link()} onClick={share} highlighted />
		</div>

		<div class="mb-3"><StrategyLinks /></div>

		<div class="mb-4 flex flex-col gap-2 rounded-lg border border-primary-200 dark:border-primary-800 p-3">
			<input
				class="w-full bg-transparent text-lg font-heading text-primary-900 dark:text-primary-100 placeholder:text-primary-400 focus:outline-none"
				placeholder={m.tool_tsk_route_name_placeholder()}
				bind:value={routeName}
				maxlength="120"
			/>
			<textarea
				class="w-full resize-y bg-transparent text-sm text-primary-700 dark:text-primary-300 placeholder:text-primary-400 focus:outline-none"
				placeholder={m.tool_tsk_route_description_placeholder()}
				bind:value={routeDescription}
				rows="2"
				maxlength="600"
			></textarea>
		</div>

		<PlanSummary {trajectory} />

		<div class="mt-3"><TskMap {trajectory} /></div>
		<p class="mt-1 text-xs italic text-primary-400">{m.tool_tsk_map_caption()}</p>

		<ol class="my-4 flex flex-col">
			{#each entries as e, i (e.id)}
				<StepForm
					id={e.id}
					role={roleOf(i)}
					fromState={fromStateAt(i)}
					sim={trajectory.steps[i]!}
					finalState={trajectory.finalState}
					step={e.step}
					canMoveUp={i > 2}
					canMoveDown={i < lastIndex - 1}
					onUpdate={updateStep}
					onRemove={removeStep}
					onMove={moveStep}
					{trajectory}
					index={i}
					desi={i === lastIndex ? desi : ''}
					onDesi={i === lastIndex ? (v) => (desi = v) : undefined}
				/>
				{#if i === lastIndex - 1}
					<li class="mb-4 ml-4 list-none"><Button label={m.tool_tsk_add_step()} onClick={addStep} /></li>
				{/if}
			{/each}
		</ol>

		<SectionSeparator title={m.tool_tsk_chaos_bag_trail()} />
		<p class="mb-2 text-xs italic text-primary-400">{m.tool_tsk_chaos_bag_trail_help()}</p>
		<div class="mb-4"><ChaosTrail {trajectory} /></div>

		<SectionSeparator title={m.tool_tsk_achievements()} />
		<div class="mb-4"><AchievementsEarned {trajectory} /></div>

		<SectionSeparator title="The Congress of the Keys" />
		<p class="mb-3 text-xs italic text-primary-400">{m.tool_tsk_congress_help()}</p>
		<div class="mb-4"><FinaleInsights {trajectory} attempt={coterieAttempt} onAttempt={(v) => (coterieAttempt = v)} /></div>
	</MarginText>
{/if}
