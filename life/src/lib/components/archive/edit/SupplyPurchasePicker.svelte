<!-- @component A `supplies` Extra answer: each investigator's purchases, a stepper per supply (one at most of a supply that can't be bought twice), and the supply points they spent. -->
<script lang="ts">
	import { Stepper } from '@5argon/arkham-life-ui';
	import {
		formatSupplyPurchases,
		parseSupplyPurchases,
		type SupplyPurchase
	} from '$lib/campaign/records/supply-purchases';
	import type { ScenarioChoiceDef } from '$lib/campaign/stats/scenario-extras';
	import type { InvestigatorRef } from '$lib/campaign/utils/investigators';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		label: string;
		items: NonNullable<ScenarioChoiceDef['items']>;
		value: string;
		investigators: InvestigatorRef[];
		onChange: (value: string) => void;
	}
	let { label, items, value, investigators, onChange }: Props = $props();

	const purchases = $derived(parseSupplyPurchases(value));
	const countOf = (investigator: string, item: string) =>
		purchases.find((p) => p.investigator === investigator && p.item === item)?.count ?? 0;
	const spent = (investigator: string) =>
		items.reduce((n, it) => n + it.cost * countOf(investigator, it.id), 0);

	function set(investigator: string, item: string, count: number) {
		const rest = purchases.filter((p) => !(p.investigator === investigator && p.item === item));
		const next: SupplyPurchase[] = [...rest, { investigator, item, count }];
		onChange(formatSupplyPurchases(next));
	}
</script>

<div>
	<p class="text-primary-600 dark:text-primary-300 mb-1 text-xs font-medium">{label}</p>
	<div class="space-y-3">
		{#each investigators as inv (inv.code)}
			<div>
				<p class="mb-1 flex items-baseline gap-2 text-sm">
					<span class="font-medium text-black dark:text-white">{inv.name}</span>
					<span class="text-primary-500 text-xs tabular-nums"
						>{m.archive_extra_supplies_spent({ points: spent(inv.code) })}</span
					>
				</p>
				<div class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-x-3 gap-y-1">
					{#each items as it (it.id)}
						<div class="flex items-center justify-between gap-2 text-xs">
							<span class="text-primary-700 dark:text-primary-200 min-w-0 truncate"
								>{it.label} <span class="text-primary-400">({it.cost})</span></span
							>
							<Stepper
								small
								hideMax
								value={countOf(inv.code, it.id)}
								max={it.repeatable ? undefined : 1}
								onChange={(n) => set(inv.code, it.id, n)}
							/>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>
