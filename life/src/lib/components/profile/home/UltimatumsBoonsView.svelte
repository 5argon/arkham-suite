<!-- @component The Ultimatums and the Boons the campaigns were played with, most used first: each one's name (a hover reads its text), how many campaigns had it, and those campaigns. Refractions are left to each campaign's page. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { UltimatumBoonUse } from '$lib/campaign/records/ultimatum-boon-usage';
	import { ultimatumBoonLabel } from '$lib/campaign/records/ultimatums-boons';
	import {
		HoverTip,
		HoverTipState,
		PlayedCampaigns,
		FULL_ROW,
		SectionLabel,
		STACKED_ONLY,
		TimesCount,
		WIDE_ONLY,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';

	let { usage }: { usage: UltimatumBoonUse[] } = $props();

	const tip = new HoverTipState();
	const groups = $derived(
		(
			[
				{ kind: 'ultimatum', label: m.home_ub_ultimatums(), icon: FaIconType.Ultimatum },
				{ kind: 'boon', label: m.home_ub_boons(), icon: FaIconType.Boon }
			] as const
		)
			.map((g) => ({ ...g, rows: usage.filter((u) => u.kind === g.kind) }))
			.filter((g) => g.rows.length)
	);
	const columns = $derived([
		{ label: m.home_ub_name() },
		{ label: m.home_ub_campaigns(), align: 'right' as const },
		{ label: '' }
	]);
</script>

<div class="space-y-5">
	{#each groups as group (group.kind)}
		<div>
			<SectionLabel>{group.label}</SectionLabel>
			<WidgetTable {columns} rows={group.rows} key={(u) => u.id}>
				{#snippet row(use)}
					{@const { name, text } = ultimatumBoonLabel(use.id)}
					<!-- One width for the name column in both tables, so Ultimatums and Boons line up. -->
					<td class="{widgetTableCell} sm:w-80">
						<span
							class="inline-flex cursor-default items-center gap-2 text-black dark:text-white"
							role="img"
							aria-label={name}
							onmouseenter={(e) => tip.showSections([text], e, true)}
							onmouseleave={tip.hide}
						>
							<FaIcon icon={group.icon} duotone />
							{name}
						</span>
						<span class="{STACKED_ONLY} ml-2"><TimesCount tally={use.tally} label={name} /></span>
					</td>
					<td class="{widgetTableCell} {WIDE_ONLY} text-right sm:w-24">
						<TimesCount tally={use.tally} label={name} />
					</td>
					<!-- Room for a few badges, so on a phone the rows stack: name and count, then the badges. -->
					<td class="{widgetTableCell} {FULL_ROW} min-w-48 sm:min-w-0">
						<PlayedCampaigns campaignIds={use.recent} total={use.tally.total} />
					</td>
				{/snippet}
			</WidgetTable>
		</div>
	{/each}
</div>
<HoverTip {tip} markup />
