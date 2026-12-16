<!--
@component
Read-only rendering of an Upgrade Planner plan. Used by the planner itself
(with an Edit button) and anywhere a saved plan string is displayed, such as
starter deck pages. Wide screens get a table with each upgrade on one row;
narrow screens stack the card before, an arrow with the XP, then the card
after.
-->
<script lang="ts">
	import { BorderedContainer, Button, CardLine, FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { type Card, CardResolver, type TabooLists } from '@5argon/arkham-kohaku';

	import { GlobalSettings_PipStyle } from '$lib/proto/generated/global_settings';
	import type { RestoreResult } from '$lib/tool/script/export/proto-string-restore';
	import { getLatestTaboo } from '$lib/tool/upgrade/taboo-helper';
	import { calculateXps } from '$lib/tool/upgrade/upgrade-table/xp-calculate';
	import * as m from '$lib/paraglide/messages.js';

	interface Prop {
		plan: RestoreResult;
		cards: Card[];
		tabooLists: TabooLists;
		/**
		 * Shows an Edit button that hands control back to the planner.
		 */
		onEdit?: () => void;
	}
	const { plan, cards, tabooLists, onEdit }: Prop = $props();

	const globalSettings = $derived({
		pipStyle: GlobalSettings_PipStyle.Pips,
		taboo: plan.exportOptions.globalSettings?.taboo ?? true
	});
	const cardResolver = $derived.by(() => {
		const latestTaboo = getLatestTaboo(tabooLists);
		return new CardResolver(cards, globalSettings.taboo && latestTaboo ? latestTaboo : null);
	});

	function resolveOrNull(code: string | null): Card | null {
		if (code === null) return null;
		try {
			return cardResolver.resolve(code);
		} catch {
			return null;
		}
	}

	type ViewRow =
		| { kind: 'divider'; text: string; total: number }
		| {
				kind: 'upgrade';
				mark: string;
				left: Card | null;
				right: Card | null;
				/** Same card going up in level. */
				levelUp: boolean;
				cost: number;
				total: number;
		  };

	const viewRows = $derived.by((): ViewRow[] => {
		const xps = calculateXps(cardResolver, plan.rows, globalSettings);
		return plan.rows.map((row, i): ViewRow => {
			if (row.divider) {
				return {
					kind: 'divider',
					text: row.dividerText,
					total: row.dividerXpCumulativeUnlock ? row.carryoverXp : xps.cumulatives[i]
				};
			}
			const left = resolveOrNull(row.left);
			const right = resolveOrNull(row.right);
			return {
				kind: 'upgrade',
				mark: row.mark,
				left,
				right,
				levelUp:
					left !== null &&
					right !== null &&
					left.name === right.name &&
					(left.xp ?? 0) < (right.xp ?? 0),
				cost: row.xpUnlock ? row.xp : xps.costs[i],
				total: xps.cumulatives[i]
			};
		});
	});
</script>

{#snippet arrow(row: Extract<ViewRow, { kind: 'upgrade' }>, down: boolean)}
	<span
		class={row.levelUp
			? 'text-survivor-600 dark:text-survivor-300 font-bold'
			: 'text-primary-600 dark:text-primary-300'}
	>
		<FaIcon
			icon={row.left === null && row.right !== null
				? FaIconType.UpgradePlannerAdd
				: down
					? FaIconType.ArrowDown
					: FaIconType.UpgradePlannerUpgradeTo}
		/>
	</span>
{/snippet}

{#snippet xp(n: number)}
	<span class="text-primary-800 dark:text-primary-200 font-['ArkhamNumber']">{n}</span><span
		class="text-primary-400 dark:text-primary-500 ml-0.5 text-xs">XP</span
	>
{/snippet}

{#if onEdit}
	<div class="mb-4 flex justify-center">
		<Button icon={FaIconType.Edit} label={m.tool_upgrade_edit_plan()} onClick={onEdit} />
	</div>
{/if}
<div class="plan-outer mx-auto">
	<BorderedContainer>
		<!-- Wide: one row per upgrade -->
		<table class="plan-table mx-auto hidden md:table">
			<thead>
				<tr class="border-primary-200 dark:border-primary-700 border-b">
					<th class="col-mark"></th>
					<th class="col-card"></th>
					<th class="col-arrow"></th>
					<th class="col-card"></th>
					<th class="col-xp header">{m.tool_upgrade_cost()}</th>
					<th class="col-xp header">{m.tool_upgrade_total()}</th>
				</tr>
			</thead>
			<tbody>
				{#each viewRows as row, i (i)}
					{#if row.kind === 'divider'}
						<tr><td class="h-2.5 p-0" colspan={6}></td></tr>
						<tr class="border-primary-200 dark:border-primary-700 border-b">
							<td class="divider-text" colspan={5}>{row.text}</td>
							<td class="xp-cell">{@render xp(row.total)}</td>
						</tr>
					{:else}
						<tr class="border-primary-200 dark:border-primary-700 border-b">
							<td class="mark-cell">{row.mark}</td>
							<td class="card-cell">
								{#if row.left !== null}<CardLine card={row.left} />{/if}
							</td>
							<td class="text-center">{@render arrow(row, false)}</td>
							<td class="card-cell">
								{#if row.right !== null}<CardLine card={row.right} />{/if}
							</td>
							<td class="xp-cell">{@render xp(row.cost)}</td>
							<td class="xp-cell">{@render xp(row.total)}</td>
						</tr>
					{/if}
				{/each}
			</tbody>
		</table>

		<!-- Narrow: before, an arrow with the XP, then after -->
		<div class="md:hidden">
			{#each viewRows as row, i (i)}
				{#if row.kind === 'divider'}
					<div
						class="border-primary-300 dark:border-primary-600 mt-3 flex items-baseline justify-between gap-2 border-b pb-1 first:mt-0"
					>
						<span class="divider-text">{row.text}</span>
						<span class="text-sm whitespace-nowrap">
							<span class="header">{m.tool_upgrade_total()}</span>
							{@render xp(row.total)}
						</span>
					</div>
				{:else}
					<div class="border-primary-200 dark:border-primary-700 border-b py-1.5">
						{#if row.left !== null}
							<CardLine card={row.left} />
						{/if}
						<div class="flex items-center gap-3 py-0.5 pl-3 text-sm">
							{@render arrow(row, true)}
							{#if row.mark !== ''}
								<span class="mark-cell">{row.mark}</span>
							{/if}
							<span class="ml-auto whitespace-nowrap">
								<span class="header">{m.tool_upgrade_cost()}</span>
								{@render xp(row.cost)}
							</span>
							<span class="whitespace-nowrap">
								<span class="header">{m.tool_upgrade_total()}</span>
								{@render xp(row.total)}
							</span>
						</div>
						{#if row.right !== null}
							<CardLine card={row.right} />
						{/if}
					</div>
				{/if}
			{/each}
		</div>
	</BorderedContainer>
</div>

<style>
	.plan-outer {
		width: 1000px;
		max-width: 100%;
	}

	.plan-table {
		table-layout: fixed;
		border-collapse: collapse;
	}

	.col-mark {
		width: 35px;
	}

	.col-card {
		width: 320px;
	}

	.col-arrow {
		width: 30px;
	}

	.col-xp {
		width: 70px;
	}

	td {
		vertical-align: middle;
		padding: 2px 4px;
	}

	.card-cell {
		height: 2.75rem;
	}

	.xp-cell {
		text-align: right;
		white-space: nowrap;
	}

	.header {
		padding: 4px;
		text-align: center;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--color-primary-600);
	}

	:global(.dark) .header {
		color: var(--color-primary-400);
	}

	.mark-cell {
		text-align: center;
		font-size: 0.75rem;
		color: var(--color-primary-700);
	}

	:global(.dark) .mark-cell {
		color: var(--color-primary-300);
	}

	.divider-text {
		padding-top: 4px;
		padding-bottom: 4px;
		font-weight: 600;
		color: var(--color-primary-800);
	}

	:global(.dark) .divider-text {
		color: var(--color-primary-200);
	}
</style>
