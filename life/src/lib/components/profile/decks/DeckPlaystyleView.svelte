<!-- @component What the decks are built to do: the share of each play role in their final lists, as a radar and a ranked list. A narrowed page draws the whole career behind it for comparison. -->
<script lang="ts">
	import type { RoleShare } from '$lib/campaign/decks/deck-views';
	import {
		BarList,
		RadarChart,
		WidgetEmpty,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		shares,
		reference = null,
		lists
	}: {
		shares: RoleShare[];
		/** The whole career's shares, on a class's or an investigator's page. */
		reference?: RoleShare[] | null;
		/** Decklists behind the shares. */
		lists: number;
	} = $props();

	const percent = (share: number) => `${Math.round(share * 100)}%`;
	// The spokes end a little past the largest share so no shape touches the rim.
	const scale = $derived(
		Math.max(0.1, ...shares.map((s) => s.share), ...(reference ?? []).map((s) => s.share)) * 1.1
	);
	const referenceOf = $derived(new Map((reference ?? []).map((s) => [s.role, s.share])));
	const detail = (s: RoleShare) =>
		reference
			? m.decks_playstyle_detail_compared({
					share: percent(s.share),
					career: percent(referenceOf.get(s.role) ?? 0)
				})
			: m.decks_playstyle_detail({ share: percent(s.share), copies: s.copies });
	const ranked = $derived([...shares].sort((a, b) => b.share - a.share));
</script>

{#if lists}
	<div class="@container">
		<div class="grid grid-cols-1 items-center gap-4 @lg:grid-cols-2">
			<RadarChart
				axes={shares.map((s) => ({
					id: s.role,
					label: m.decks_role({ role: s.role }),
					value: s.share / scale,
					reference: reference ? (referenceOf.get(s.role) ?? 0) / scale : undefined,
					detail: detail(s)
				}))}
			/>
			<BarList
				rows={ranked.map((s) => ({
					id: s.role,
					label: m.decks_role({ role: s.role }),
					value: s.share,
					max: scale,
					text: percent(s.share),
					detail: m.decks_role_about({ role: s.role })
				}))}
			/>
		</div>
	</div>
	<WidgetNote>
		{reference
			? m.decks_playstyle_note_compared({ count: lists })
			: m.decks_playstyle_note({ count: lists })}
	</WidgetNote>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
