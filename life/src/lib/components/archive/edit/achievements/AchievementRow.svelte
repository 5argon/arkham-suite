<!--
@component
One achievement in the editor. A log-inferred one shows its state (the gear opens what it checks);
a manual one, or an Extra-inferred one without its data, gets a tick box, warning when its
prerequisite is missing. A `list` achievement has a row per item, ticked by its own rule, by hand, or
by hand where its rule doesn't. Icons beside the title say how it is checked and how it is tracked. A
tally has a count to keep, past its goal and once earned too, since the profile shows the highest. A
campaign-wide rule not earned yet has a note of whether it is being attempted or failed.
-->
<script lang="ts">
	import AutoCheck from './AutoCheck.svelte';
	import { safeMarkup } from '$lib/profile/markup';
	import type {
		AchievementProgress,
		AchievementTrace,
		ResolvedAchievement
	} from '@5argon/arkham-campaign-data';
	import { achievementLogSource } from '@5argon/arkham-campaign-data';
	import {
		Checkbox,
		FaIcon,
		FaIconType,
		Modal,
		RadioButtons,
		RuleTree,
		Stepper
	} from '@5argon/arkham-life-ui';
	import type { AchievementTracker } from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';
	import { manualTickKey } from '$lib/campaign/records/recorded-state';
	import { cleanGlyphText } from '$lib/campaign/utils/entry-text';
	import {
		AchievementTracking,
		HoverTip,
		HoverTipState
	} from '$lib/components/profile/_primitives';

	interface Props {
		resolved: ResolvedAchievement;
		progress: AchievementProgress;
		/** How it checks itself: from the log, from the log plus Extra inputs, or not at all. */
		scope: 'log' | 'extra' | 'manual';
		/** Its rules as trees, checked against this play, for the window its icon opens. */
		trace: AchievementTrace;
		/** Manual tick keys (see `manualTickKey`). */
		manual: Set<string>;
		prereq: 'ok' | 'warn' | 'unknown';
		/** A manual one the log proves earned (`impliedBy`), or whose tally reached its goal. */
		implied?: boolean;
		/** Its note, for a tally or a campaign-wide rule. */
		tracker?: AchievementTracker;
		onTracker: (value: AchievementTracker | null) => void;
		onToggle: (itemId: string | undefined, earned: boolean) => void;
	}

	let {
		resolved,
		progress,
		scope,
		trace,
		manual,
		prereq,
		implied = false,
		tracker,
		onTracker,
		onToggle
	}: Props = $props();

	const def = $derived(resolved.def);
	const inferred = $derived(scope !== 'manual');
	const isList = $derived(def.type === 'list' && Array.isArray(def.items));
	const statusIcon = $derived(
		scope === 'extra'
			? FaIconType.AchievementInferredExtra
			: scope === 'log'
				? FaIconType.AchievementInferred
				: FaIconType.AchievementManual
	);
	let conditionsOpen = $state(false);
	/** A hand-ticked one opens the window too when a rule proves it or it has a prerequisite. */
	const opensRules = $derived(inferred || !!trace.impliedWhen || !!trace.needs);
	const hasRules = $derived(
		!!(trace.earnedWhen || trace.items?.length || trace.impliedWhen || trace.needs)
	);

	/** A log entry's blank (`#name#`) as a dimmed word in a darker box, so it reads as the part the
	 *  log fills in. Runs after `safeMarkup`; the word is letters and underscores only. */
	const withPlaceholders = (html: string) =>
		html.replace(
			/#([A-Za-z_]+)#/g,
			(_, word: string) =>
				`<span class="rounded bg-black/10 px-1 text-primary-500 dark:bg-black/30 dark:text-primary-400">${word.replace(/_/g, ' ')}</span>`
		);

	const listItems = $derived.by(() => {
		if (!isList || !def.items) return [];
		const labels = resolved.en.items ?? {};
		return def.items.map((id) => ({ id, label: labels[id] ?? id }));
	});

	const key = (itemId?: string) => manualTickKey(def.id, itemId);
	const autoEarned = $derived((inferred && progress.earned === true) || implied);
	/** An `extra` achievement also takes a manual tick, for players who never fill the Extra tab. */
	const earned = $derived(scope === 'log' ? autoEarned : autoEarned || manual.has(def.id));

	/** Where the check reads the log: its notes, the Earned Story Assets/Weaknesses boxes, or both. */
	const source = $derived(achievementLogSource(def));
	const tipText = $derived.by(() => {
		if (scope === 'extra') return m.archive_ach_tip_extra();
		if (scope === 'log')
			return source === 'storyBox'
				? m.archive_ach_tip_story_box()
				: source === 'both'
					? m.archive_ach_tip_log_story_box()
					: m.archive_ach_tip_log();
		if (!def.impliedBy)
			return def.acrossScenarios === 'tally' && def.type === 'count'
				? m.archive_ach_tip_manual_tally()
				: m.archive_ach_tip_manual();
		return source === 'storyBox'
			? m.archive_ach_tip_manual_partly_story_box()
			: m.archive_ach_tip_manual_partly();
	});
	const tip = new HoverTipState();
</script>

<li class="flex gap-3">
	<span class="text-secondary-500 dark:text-secondary-400 mt-0.5">
		<FaIcon icon={FaIconType.Achievement} />
	</span>
	<div class="min-w-0 flex-1">
		<div
			class="text-secondary-900 dark:text-secondary-100 flex items-center gap-2 font-bold"
			class:opacity-60={!earned}
		>
			{resolved.en.title}
			{#if opensRules}
				<button
					type="button"
					class="text-primary-400 hover:text-secondary-500 cursor-pointer"
					aria-label={tipText}
					onmouseenter={(e) => tip.showText(tipText, e)}
					onmouseleave={tip.hide}
					onclick={() => (conditionsOpen = true)}
				>
					<FaIcon icon={statusIcon} />
				</button>
			{:else}
				<span
					class="text-primary-400"
					role="img"
					aria-label={tipText}
					onmouseenter={(e) => tip.showText(tipText, e)}
					onmouseleave={tip.hide}
				>
					<FaIcon icon={statusIcon} />
				</span>
			{/if}
			<AchievementTracking
				acrossCampaigns={def.acrossCampaigns}
				acrossScenarios={def.acrossScenarios}
				returnToOnly={def.returnToOnly}
				needsCards={def.needsCards}
			/>
		</div>
		<div class="text-primary-700 dark:text-primary-300 text-sm">
			{@html safeMarkup(cleanGlyphText(resolved.en.text))}
		</div>

		{#if isList}
			<ul class="mt-1.5 space-y-1">
				{#each listItems as it (it.id)}
					{@const itemAuto = progress.items?.[it.id] === true}
					<li class="flex items-center gap-2 text-sm">
						{#if !itemAuto && (def.itemsByHand || !def.itemInfer?.[it.id])}
							<Checkbox
								label={it.label}
								checked={manual.has(key(it.id))}
								onChange={() => onToggle(it.id, !manual.has(key(it.id)))}
							/>
						{:else}
							<AutoCheck checked={itemAuto} />
							<span class="text-primary-700 dark:text-primary-300" class:opacity-50={!itemAuto}
								>{it.label}</span
							>
						{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<div class="mt-1.5">
				{#if autoEarned}
					<span
						class="text-secondary-700 dark:text-secondary-300 inline-flex items-center gap-1.5 text-xs font-semibold"
					>
						<AutoCheck checked />
						{m.archive_ach_earned_auto()}
					</span>
				{:else if scope === 'log'}
					<span class="text-primary-500 inline-flex items-center gap-1.5 text-xs">
						<AutoCheck checked={false} />
						{m.archive_ach_not_earned()}
					</span>
				{:else}
					<Checkbox
						label={m.archive_ach_earned()}
						checked={manual.has(def.id)}
						onChange={() => onToggle(undefined, !manual.has(def.id))}
					/>
					{#if scope === 'extra'}
						<p class="text-primary-400 mt-1 text-xs">{m.archive_ach_extra_hint()}</p>
					{/if}
					{#if manual.has(def.id) && prereq === 'warn'}
						<p class="mt-1 text-xs text-amber-600 dark:text-amber-400">
							{m.archive_ach_prereq_warn()}
						</p>
					{/if}
				{/if}
			</div>
		{/if}
		{#if def.acrossScenarios === 'tally' || (def.acrossScenarios && !earned)}
			<div class="mt-2">
				{#if def.acrossScenarios === 'tally'}
					<div class="flex items-center gap-2 text-sm">
						<span class="text-primary-600 dark:text-primary-300">{m.archive_ach_tally()}</span>
						<Stepper
							small
							label={m.archive_ach_tally()}
							value={typeof tracker === 'number' ? tracker : 0}
							goal={def.type === 'count' ? def.max : undefined}
							onChange={(n) => onTracker(n)}
						/>
					</div>
				{:else}
					<RadioButtons
						label={m.archive_ach_rule()}
						hideLabel
						selectedValue={typeof tracker === 'string' ? tracker : 'none'}
						choices={[
							{ value: 'none', label: m.archive_ach_rule_none() },
							{ value: 'attempting', label: m.archive_ach_rule_attempting() },
							{ value: 'failed', label: m.archive_ach_rule_failed() }
						]}
						onChange={(v) => onTracker(v === 'attempting' || v === 'failed' ? v : null)}
					/>
				{/if}
			</div>
		{/if}
	</div>

	<HoverTip {tip} />
</li>

{#snippet conditionText(text: string)}
	{@html withPlaceholders(safeMarkup(text))}
{/snippet}

<Modal isOpen={conditionsOpen} onClose={() => (conditionsOpen = false)} title={resolved.en.title}>
	<div class="text-primary-800 dark:text-primary-200 space-y-4 py-2 text-sm">
		{#if trace.earnedWhen || trace.items?.length}
			<div class="space-y-2">
				<p class="text-primary-600 dark:text-primary-300">
					{scope === 'extra' ? m.archive_ach_modal_extra() : m.archive_ach_modal_log()}
				</p>
				{#if trace.earnedWhen}
					<RuleTree node={trace.earnedWhen} text={conditionText} />
				{/if}
				{#each trace.items ?? [] as item (item.id)}
					<div class="space-y-1">
						<p class="font-medium">{item.label}</p>
						<RuleTree node={item.node} text={conditionText} />
					</div>
				{/each}
			</div>
		{/if}
		{#if trace.impliedWhen}
			<div class="space-y-2">
				<p class="text-primary-600 dark:text-primary-300">{m.archive_ach_modal_implied()}</p>
				<RuleTree node={trace.impliedWhen} text={conditionText} />
			</div>
		{/if}
		{#if trace.needs}
			<div class="space-y-2">
				<p class="text-primary-600 dark:text-primary-300">{m.archive_ach_modal_needs()}</p>
				<RuleTree node={trace.needs} text={conditionText} />
			</div>
		{/if}
		{#if !hasRules}
			<p>{@html safeMarkup(cleanGlyphText(resolved.en.text))}</p>
		{/if}
	</div>
</Modal>
