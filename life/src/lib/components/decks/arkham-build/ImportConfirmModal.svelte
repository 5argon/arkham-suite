<!--
@component
The last look before an arkham.build import: the player's decks now and after, and the decks in the
import worth a second look, with a way to show them in the list.
-->
<script lang="ts">
	import { Button, FaIconType, Modal, RadioButtons } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { WidgetTable, widgetTableCell } from '$lib/components/profile/_primitives';
	import { planChanges, type ImportDate, type ImportPlan } from '$lib/database/arkham-build-import';
	import { rosterTier, type DatabaseDocument } from '$lib/database/document';

	interface Props {
		isOpen: boolean;
		doc: DatabaseDocument;
		plan: ImportPlan;
		date: ImportDate;
		onDate: (date: ImportDate) => void;
		/** Decks in the import without upgrades. */
		single: number;
		/** Decks in the import arkham.build finds not legal. */
		problems: number;
		/** Close and show the decks in the import without upgrades. */
		onShowSingle: () => void;
		/** Close and show the decks in the import that are not legal. */
		onShowProblems: () => void;
		playerName: (playerCode: string) => string;
		onConfirm: () => void;
		onCancel: () => void;
	}
	let {
		isOpen,
		doc,
		plan,
		date,
		onDate,
		single,
		problems,
		onShowSingle,
		onShowProblems,
		playerName,
		onConfirm,
		onCancel
	}: Props = $props();

	const changes = $derived(
		[...planChanges(doc, plan).values()]
			.filter((c) => c.added > 0 || c.updated > 0)
			.sort((a, b) => rosterTier(doc, a.playerCode) - rosterTier(doc, b.playerCode))
	);
	const columns = [
		{ label: m.decks_arkham_build_col_player() },
		{ label: m.decks_arkham_build_confirm_col_now(), align: 'right' as const },
		{ label: m.decks_arkham_build_confirm_col_added(), align: 'right' as const },
		{ label: m.decks_arkham_build_confirm_col_updated(), align: 'right' as const },
		{ label: m.decks_arkham_build_confirm_col_after(), align: 'right' as const }
	];
	const count = $derived(plan.add.length + plan.update.length);
</script>

<Modal {isOpen} onClose={onCancel} title={m.decks_arkham_build_confirm_title()} maxWidth="md">
	<div class="flex flex-col gap-4 py-2 text-sm text-black dark:text-white">
		<section>
			<h3 class="text-primary-800 dark:text-primary-200 mb-1 font-semibold">
				{m.decks_arkham_build_confirm_players()}
			</h3>
			<WidgetTable {columns} rows={changes} key={(c) => c.playerCode}>
				{#snippet row(c)}
					<td class={widgetTableCell}>{playerName(c.playerCode)}</td>
					<td class="{widgetTableCell} text-right tabular-nums">{c.before}</td>
					<td class="{widgetTableCell} text-right tabular-nums">{c.added ? `+${c.added}` : '–'}</td>
					<td class="{widgetTableCell} text-right tabular-nums">{c.updated || '–'}</td>
					<td class="{widgetTableCell} text-right font-semibold tabular-nums">
						{c.before + c.added}
					</td>
				{/snippet}
			</WidgetTable>
		</section>
		{#if plan.add.length}
			<section>
				<RadioButtons
					label={m.decks_arkham_build_date()}
					selectedValue={date}
					onChange={(v) => onDate(v as ImportDate)}
					choices={[
						{ value: 'updated', label: m.decks_arkham_build_date_updated() },
						{ value: 'today', label: m.decks_arkham_build_date_today() }
					]}
				/>
			</section>
		{/if}
		{#if single || problems}
			<ul class="text-primary-700 dark:text-primary-300 flex flex-col gap-2">
				{#if single}
					<li class="flex flex-wrap items-center justify-between gap-2">
						<span>{m.decks_arkham_build_confirm_single({ count: single })}</span>
						<Button
							label={m.decks_arkham_build_show_them()}
							icon={FaIconType.Magnify}
							onClick={onShowSingle}
						/>
					</li>
				{/if}
				{#if problems}
					<li class="flex flex-wrap items-center justify-between gap-2">
						<span>{m.decks_arkham_build_confirm_problem({ count: problems })}</span>
						<Button
							label={m.decks_arkham_build_show_them()}
							icon={FaIconType.Magnify}
							onClick={onShowProblems}
						/>
					</li>
				{/if}
			</ul>
		{/if}
	</div>
	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button label={m.common_cancel()} onClick={onCancel} />
			<Button
				label={m.decks_arkham_build_confirm_button({ count })}
				icon={FaIconType.Import}
				highlighted
				onClick={onConfirm}
			/>
		</div>
	{/snippet}
</Modal>
