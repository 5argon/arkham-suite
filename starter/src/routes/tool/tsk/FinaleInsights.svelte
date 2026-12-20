<script lang="ts">
	import { ChaosTokenIcon } from '@5argon/arkham-icon';
	import { ChaosToken } from '@5argon/arkham-kohaku';
	import { Dropdown, type Option } from '@5argon/arkham-life-ui';
	import {
		characterName,
		logText,
		optionText,
		type CoterieAttempt,
		type CoteriePathCheck,
		type MemberVoteDetail,
		type PlanTrajectory,
		type Vote
	} from '@5argon/arkham-tsk-solver';
	import * as m from '$lib/paraglide/messages.js';
	import { epilogueLabel, judgmentLabel } from './helpers';

	// `attempt` is the plan's current "you may overthrow/join" choice ('' = let the game decide).
	// `onAttempt` is supplied only in the editor; the read-only view passes none and shows the choice as text.
	let {
		trajectory,
		attempt = '',
		onAttempt
	}: { trajectory: PlanTrajectory; attempt?: string; onAttempt?: (v: string) => void } = $props();

	const fd = $derived(trajectory.finaleDetail);
	const pred = $derived(fd.prediction);

	const judgmentCondition = $derived(
		optionText('59-Z', 'COTK.judgment', pred.judgment)?.condition ?? ''
	);
	const version = $derived(pred.version.split('.').pop()?.toUpperCase() ?? pred.version); // COTK.v2 → V2

	// Vote groups. Nay = wants the cell spared; Yea = wants it condemned (a tie counts as Yea);
	// the rest abstain or are eerily silent (silent feeds the "destroyed from within" ending).
	const byVote = (v: Vote) => fd.members.filter((voter) => voter.vote === v);
	const nay = $derived(byVote('nay'));
	const yea = $derived(byVote('yea'));
	const neither = $derived(
		fd.members.filter((voter) => voter.vote === 'abstain' || voter.vote === 'silent')
	);
	const silentCount = $derived(byVote('silent').length);

	const attemptText: Record<CoterieAttempt, string> = {
		overthrow: m.tool_tsk_attempt_overthrow(),
		join: m.tool_tsk_join_the_coterie(),
		asset: m.tool_tsk_attempt_decline()
	};
	const attemptOptions = $derived<Option<string>[]>([
		{ value: '', label: m.tool_tsk_attempt_default() },
		...fd.attemptOptions.map((a) => ({ value: a, label: attemptText[a] }))
	]);
	// Keep the chosen attempt valid: if it's no longer one the table offers, fall back to default.
	const effectiveAttempt = $derived(
		fd.attemptOptions.includes(attempt as CoterieAttempt) ? attempt : ''
	);
</script>

{#snippet member(voter: MemberVoteDetail)}
	<li class="flex flex-col">
		<span class="text-primary-800 dark:text-primary-200">
			{characterName(voter.member)}
			{#if voter.vote === 'silent'}<i
					class="fa-solid fa-volume-xmark ml-1 text-primary-400"
					title={m.tool_tsk_eerily_silent()}
				></i>{/if}
		</span>
		{#if !voter.isDefault && voter.viaLog}
			<span class="text-[0.7rem] text-primary-400">↳ {logText(voter.viaLog)}</span>
		{:else if voter.note}
			<span class="text-[0.7rem] text-primary-400"
				>↳ {voter.note === 'coinFlipLightOfPharosBearer'
					? m.tool_tsk_note_coin_flip_light_of_pharos()
					: voter.note === 'leadInvestigatorForcedToVoteYea'
						? m.tool_tsk_note_lead_forced_yea()
						: voter.note}</span
			>
		{/if}
	</li>
{/snippet}

{#snippet pathCard(check: CoteriePathCheck, title: string)}
	<div
		class="flex-1 rounded-lg border p-3 {check.eligible
			? 'border-secondary-300 dark:border-secondary-800 bg-secondary-50/50 dark:bg-secondary-950/20'
			: 'border-primary-200 dark:border-primary-800'}"
	>
		<div class="flex items-center justify-between gap-2">
			<span class="text-primary-900 dark:text-primary-100">{title}</span>
			{#if check.eligible}
				<span
					class="rounded bg-secondary-200 px-1.5 py-0.5 text-[0.7rem] font-medium text-secondary-800 dark:bg-secondary-900 dark:text-secondary-200"
					>{m.tool_tsk_path_open()}</span
				>
			{:else}
				<span
					class="rounded bg-primary-100 px-1.5 py-0.5 text-[0.7rem] font-medium text-primary-500 dark:bg-primary-900 dark:text-primary-400"
					>{m.tool_tsk_path_blocked()}</span
				>
			{/if}
		</div>
		<p class="mt-1 text-xs text-primary-500 dark:text-primary-400">
			{m.tool_tsk_path_requirement()}
		</p>
		<ul class="mt-1 flex flex-col gap-0.5 text-sm">
			{#each check.requiredNay as id (id)}
				{@const ok = check.metNay.includes(id)}
				<li
					class={ok
						? 'text-secondary-700 dark:text-secondary-300'
						: 'text-survivor-700 dark:text-survivor-300'}
				>
					<i class="fa-solid {ok ? 'fa-check' : 'fa-xmark'} mr-1"></i>{ok
						? characterName(id)
						: m.tool_tsk_not_voting_nay({ name: characterName(id) })}
				</li>
			{/each}
		</ul>
		{#if !check.nayWins}
			<p class="mt-1 text-xs text-survivor-600 dark:text-survivor-400">
				{m.tool_tsk_path_closed_yeas_win()}
			</p>
		{/if}
	</div>
{/snippet}

<div class="flex flex-col gap-4">
	<div class="rounded-lg border border-primary-200 dark:border-primary-800 p-4">
		<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
			<span class="text-lg text-primary-900 dark:text-primary-100"
				>{judgmentLabel(pred.judgment)}</span
			>
			<span class="text-sm text-primary-400">{m.tool_tsk_finale_version({ version })}</span>
		</div>
		{#if judgmentCondition}<p class="mt-1 text-sm text-primary-600 dark:text-primary-300">
				{judgmentCondition}
			</p>{/if}
		<div class="mt-2 flex flex-wrap gap-4 text-sm text-primary-700 dark:text-primary-300">
			<span class="flex items-center gap-1.5"
				><i class="fa-solid fa-flag-checkered text-primary-400"></i>{epilogueLabel(
					pred.epilogue
				)}</span
			>
			<span class="flex items-center gap-1.5" title={m.tool_tsk_foundation_trust()}>
				<span class="flex text-base"
					><ChaosTokenIcon chaosToken={ChaosToken.TokenTablet} noColor /></span
				>{m.tool_tsk_foundation_trust_count({ count: pred.trust })}
			</span>
			<span class="flex items-center gap-1.5" title={m.tool_tsk_cell_deception()}>
				<span class="flex text-base"
					><ChaosTokenIcon chaosToken={ChaosToken.TokenElderThing} noColor /></span
				>{m.tool_tsk_cell_deception_count({ count: pred.deception })}
			</span>
		</div>
	</div>

	<div class="rounded-lg border border-primary-200 dark:border-primary-800 p-4">
		<div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
			<h4 class="text-primary-900 dark:text-primary-100">
				{m.tool_tsk_coterie_vote()}
			</h4>
			<span class="text-xs text-primary-400"
				>{pred.nayWins
					? m.tool_tsk_vote_tally_spared({ nay: pred.nay, yea: pred.yea })
					: m.tool_tsk_vote_tally_condemned({ nay: pred.nay, yea: pred.yea })}</span
			>
		</div>
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
			<div>
				<div
					class="mb-1 text-xs font-semibold uppercase tracking-wide text-secondary-700 dark:text-secondary-300"
				>
					{m.tool_tsk_vote_nay_heading({ count: nay.length })}
				</div>
				<ul class="flex flex-col gap-1 text-sm">
					{#each nay as voter (voter.member)}{@render member(voter)}{/each}{#if !nay.length}<li
							class="text-xs italic text-primary-400"
						>
							{m.tool_tsk_none()}
						</li>{/if}
				</ul>
			</div>
			<div>
				<div
					class="mb-1 text-xs font-semibold uppercase tracking-wide text-survivor-700 dark:text-survivor-300"
				>
					{m.tool_tsk_vote_yea_heading({ count: yea.length })}
				</div>
				<ul class="flex flex-col gap-1 text-sm">
					{#each yea as voter (voter.member)}{@render member(voter)}{/each}{#if !yea.length}<li
							class="text-xs italic text-primary-400"
						>
							{m.tool_tsk_none()}
						</li>{/if}
				</ul>
			</div>
			<div>
				<div
					class="mb-1 text-xs font-semibold uppercase tracking-wide text-primary-500 dark:text-primary-400"
				>
					{m.tool_tsk_vote_abstain_heading({ count: neither.length })}
				</div>
				<ul class="flex flex-col gap-1 text-sm">
					{#each neither as voter (voter.member)}{@render member(
							voter
						)}{/each}{#if !neither.length}<li class="text-xs italic text-primary-400">
							{m.tool_tsk_none()}
						</li>{/if}
				</ul>
			</div>
		</div>
		{#if silentCount >= 3}
			<p class="mt-2 text-xs text-primary-600 dark:text-primary-300">
				<i class="fa-solid fa-volume-xmark mr-1"></i>{m.tool_tsk_eerily_silent_destroyed({
					count: silentCount
				})}
			</p>
		{/if}
	</div>

	<div>
		<div class="mb-2 flex flex-col gap-2 sm:flex-row">
			{@render pathCard(fd.overthrow, m.tool_tsk_overthrow_the_coterie())}
			{@render pathCard(fd.join, m.tool_tsk_join_the_coterie())}
		</div>
		{#if fd.attemptOptions.length}
			{#if onAttempt}
				<div class="max-w-md">
					<Dropdown
						value={effectiveAttempt}
						label={m.tool_tsk_attempt_label()}
						options={attemptOptions}
						onchange={(v) => onAttempt(v)}
					/>
					<p class="mt-1 text-xs italic text-primary-400">{m.tool_tsk_attempt_help()}</p>
				</div>
			{:else if effectiveAttempt}
				<p class="text-sm text-primary-700 dark:text-primary-300">
					<i class="fa-solid fa-gavel mr-1 text-primary-400"></i>{m.tool_tsk_at_the_congress({
						choice: attemptText[effectiveAttempt as CoterieAttempt]
					})}
				</p>
			{/if}
		{/if}
	</div>

	<div class="rounded-lg border border-primary-200 dark:border-primary-800 p-4">
		<h4 class="mb-1 text-primary-900 dark:text-primary-100">
			{m.tool_tsk_epilogue_heading()}
		</h4>
		<p class="mb-3 text-xs text-primary-500 dark:text-primary-400">{m.tool_tsk_epilogue_help()}</p>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<div
					class="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary-800 dark:text-primary-200"
				>
					<span class="flex text-base"
						><ChaosTokenIcon chaosToken={ChaosToken.TokenTablet} noColor /></span
					>{m.tool_tsk_foundation_trust_tally({ count: pred.trust })}
				</div>
				<ul class="flex flex-col gap-0.5 text-sm">
					{#each fd.foundationTrust as c (c.log)}
						<li class={c.met ? 'text-secondary-700 dark:text-secondary-300' : 'text-primary-400'}>
							<i class="fa-solid {c.met ? 'fa-square-check' : 'fa-square'} mr-1"></i>{logText(
								c.log
							)}
						</li>
					{/each}
				</ul>
			</div>
			<div>
				<div
					class="mb-1 flex items-center gap-1.5 text-sm font-semibold text-primary-800 dark:text-primary-200"
				>
					<span class="flex text-base"
						><ChaosTokenIcon chaosToken={ChaosToken.TokenElderThing} noColor /></span
					>{m.tool_tsk_cell_deception_tally({ count: pred.deception })}
				</div>
				<ul class="flex flex-col gap-0.5 text-sm">
					{#each fd.cellDeception as c (c.log)}
						<li class={c.met ? 'text-survivor-700 dark:text-survivor-300' : 'text-primary-400'}>
							<i class="fa-solid {c.met ? 'fa-square-check' : 'fa-square'} mr-1"></i>{logText(
								c.log
							)}
						</li>
					{/each}
				</ul>
			</div>
		</div>
		<p class="mt-3 text-sm text-primary-700 dark:text-primary-300">
			<i class="fa-solid fa-flag-checkered mr-1 text-primary-400"></i>{epilogueLabel(pred.epilogue)}
		</p>
	</div>
</div>
