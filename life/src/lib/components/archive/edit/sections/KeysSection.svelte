<!--
@component
TSK `scarletKeys`: each Key's bearer, one of the campaign's investigators or a Red Coterie NPC,
stored as the entry's string arg. An unassigned Key records nothing. As on the sheet, each Key has a
box in front, ticked when an investigator bears it; it follows the bearer and isn't set by hand.
-->
<script lang="ts">
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import { Dropdown, FaIcon, FaIconType, type OptionOrGroup } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { itemLabel } from '$lib/campaign/records/campaign-log-source';
	import { firstString, makeEntry, type LocalLog } from '$lib/campaign/records/recorded-state';
	import {
		SCARLET_KEY_NPC_BEARERS,
		SCARLET_KEY_NPC_CODES
	} from '$lib/campaign/campaigns/tsk/bearers';
	import { campaignInvestigatorOf } from '$lib/campaign/decks/card-identity';
	import ListTable from '$lib/components/ListTable.svelte';
	import { TABLE_ROW } from '$lib/components/list-table';
	import type { RosterSectionProps } from './types';

	let { log, section, entries, investigators, onChange }: RosterSectionProps = $props();

	const keys = $derived(section.items ?? []);
	const keyOf = (id: string) => `${section.id}.${id}`;

	/** Key id → bearer code ('' = unassigned). */
	const bearers = $derived(
		Object.fromEntries(
			keys.map((k) => {
				const e = entries.find((x) => x.key === keyOf(k.id));
				return [k.id, (e && firstString(e.args)) ?? ''];
			})
		)
	);

	function setBearer(keyId: string, bearer: string) {
		const next: LocalLog[] = [];
		for (const k of keys) {
			const b = k.id === keyId ? bearer : bearers[k.id];
			if (b) next.push(makeEntry(section.id, keyOf(k.id), [{ type: 'string', value: b }]));
		}
		onChange(next);
	}

	const bearerOptions = $derived.by((): OptionOrGroup<string>[] => {
		const groups: OptionOrGroup<string>[] = [
			{ value: '', label: `— ${m.archive_keys_bearer()} —` }
		];
		if (investigators.length > 0) {
			groups.push({
				groupLabel: m.archive_keys_investigators(),
				options: investigators.map((i) => ({ value: i.code, label: i.name }))
			});
		}
		// NPC bearers in their narrative groups (Red Coterie, and Abarran from Fortune and Folly).
		for (const groupLabel of new Set(SCARLET_KEY_NPC_BEARERS.map((n) => n.group))) {
			groups.push({
				groupLabel,
				options: SCARLET_KEY_NPC_BEARERS.filter((n) => n.group === groupLabel).map((n) => ({
					value: n.code,
					label: n.name
				}))
			});
		}
		return groups;
	});

	/** A stored bearer as one of the campaign's decks when it names that investigator by another
	 *  printing (an ArkhamCards import's Tommy Muldoon 06001 for the Chapter 2 deck 60151). */
	const shown = (code: string) =>
		!code || SCARLET_KEY_NPC_CODES.has(code)
			? code
			: (campaignInvestigatorOf(
					code,
					investigators.map((i) => i.code)
				) ?? code);

	const isInvestigatorBearer = (code: string) =>
		!!code && !SCARLET_KEY_NPC_CODES.has(code) && investigators.some((i) => i.code === code);

	const tip = new HoverTipState();
</script>

<ListTable>
	{#each keys as k (k.id)}
		{@const borne = isInvestigatorBearer(shown(bearers[k.id]))}
		<tr class={TABLE_ROW}>
			<td class="w-0 py-1 pl-3 align-middle">
				{#if borne}
					<span
						class="text-secondary-600 dark:text-secondary-400 flex"
						role="img"
						aria-label={m.archive_keys_borne_by_investigator()}
						onmouseenter={(e) => tip.showText(m.archive_keys_borne_by_investigator(), e)}
						onmouseleave={tip.hide}
					>
						<FaIcon icon={FaIconType.CheckBoxChecked} />
					</span>
				{:else}
					<span class="text-primary-300 dark:text-primary-600 flex" aria-hidden="true">
						<FaIcon icon={FaIconType.CheckBox} />
					</span>
				{/if}
			</td>
			<td
				class="min-w-32 px-2 py-1 align-middle text-sm font-medium text-black sm:whitespace-nowrap dark:text-white"
			>
				{itemLabel(log, k.id)}
			</td>
			<td class="w-full min-w-36 py-1 pr-2 align-middle">
				<Dropdown
					label={m.archive_keys_bearer()}
					hideLabel
					options={bearerOptions}
					value={shown(bearers[k.id])}
					onchange={(v) => setBearer(k.id, v)}
				/>
			</td>
		</tr>
	{/each}
</ListTable>

<HoverTip {tip} />
