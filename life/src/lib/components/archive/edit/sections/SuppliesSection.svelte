<!--
@component
A `supplies` section (TFA / RTTFA): a table of supplies by investigator, a tick for a single supply
and a counter for a repeatable one (Provisions, Medicine). Keyed
`"<section>.<investigatorCode>.<supplyId>"`. Supplies belong to an investigator, so without decks it
points to Players & Decks instead.
-->
<script lang="ts">
	import { CardSquare, Checkbox, Stepper } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import { itemLabel } from '$lib/campaign/records/campaign-log-source';
	import { firstNumber, makeEntry } from '$lib/campaign/records/recorded-state';
	import ListTable from '$lib/components/ListTable.svelte';
	import {
		TABLE_CELL,
		TABLE_HEAD,
		TABLE_ROW,
		TABLE_STAY,
		TABLE_STAY_CELL
	} from '$lib/components/list-table';
	import type { RosterSectionProps } from './types';

	let { log, section, entries, investigators, onChange }: RosterSectionProps = $props();

	const supplies = $derived(section.items ?? []);
	const slots = $derived(investigators);

	const key = (invCode: string, supplyId: string) => `${section.id}.${invCode}.${supplyId}`;
	function qty(invCode: string, supplyId: string): number {
		const e = entries.find((x) => x.key === key(invCode, supplyId));
		if (!e) return 0;
		// A single supply records presence only.
		return firstNumber(e.args) ?? 1;
	}

	function setQty(invCode: string, supplyId: string, q: number) {
		const next = entries.filter((e) => e.key !== key(invCode, supplyId));
		const repeatable = supplies.find((s) => s.id === supplyId)?.repeatable;
		if (q > 0) {
			next.push(
				makeEntry(
					section.id,
					key(invCode, supplyId),
					repeatable ? [{ type: 'number', value: String(q) }] : []
				)
			);
		}
		onChange(next);
	}
</script>

{#if slots.length === 0}
	<p class="text-primary-400 dark:text-primary-500 text-sm">
		{m.archive_supplies_no_investigators({ tab: m.archive_tab_players_and_decks() })}
	</p>
{:else}
	<ListTable>
		{#snippet head()}
			<th class="{TABLE_HEAD} {TABLE_STAY}">{m.archive_supplies_supply()}</th>
			<th class="{TABLE_HEAD} text-right">{m.archive_supplies_cost()}</th>
			{#each slots as inv (inv.code)}
				{@const card = cardByCode(inv.code)}
				<th class="{TABLE_HEAD} text-center">
					<span class="inline-flex max-w-24 flex-col items-center gap-0.5">
						{#if card}<CardSquare {card} small />{/if}
						<span class="w-full truncate">{inv.name}</span>
					</span>
				</th>
			{/each}
		{/snippet}
		{#each supplies as s (s.id)}
			{@const name = itemLabel(log, s.id)}
			<tr class={TABLE_ROW}>
				<th scope="row" class="{TABLE_CELL} {TABLE_STAY_CELL} text-left font-normal">{name}</th>
				<td class="{TABLE_CELL} text-primary-500 text-right tabular-nums">{s.cost ?? ''}</td>
				{#each slots as inv (inv.code)}
					{@const q = qty(inv.code, s.id)}
					{@const label = `${name}, ${inv.name}`}
					<td class="{TABLE_CELL} text-center">
						{#if s.repeatable}
							<Stepper small {label} value={q} onChange={(v) => setQty(inv.code, s.id, v)} />
						{:else}
							<Checkbox
								small
								hideLabel
								{label}
								checked={q > 0}
								onChange={() => setQty(inv.code, s.id, q > 0 ? 0 : 1)}
							/>
						{/if}
					</td>
				{/each}
			</tr>
		{/each}
	</ListTable>
{/if}
