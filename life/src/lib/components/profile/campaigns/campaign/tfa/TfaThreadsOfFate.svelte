<!-- @component Threads of Fate: each decision node in book order, lit to the side chosen most; forging your own path opens Turn Back Time. -->
<script lang="ts">
	import type { CampaignTfa, TfaFork } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		ACCENT,
		IconTrack,
		SectionLabel,
		type IconTrackItem
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { TFA_CARD } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	interface BranchCell extends IconTrackItem {
		glyph: string;
		sub: string;
	}

	const NEUTRAL = 'text-primary-300 dark:text-primary-600';
	const GOLD = ACCENT.caution;
	const BLUE = ACCENT.sky;
	const GREEN = ACCENT.good;
	const VIOLET = ACCENT.violet;
	const FORGE = 'text-fuchsia-600 dark:text-fuchsia-400';

	/** Each fork's node name, its two sides and their tints. */
	const FORK: Record<
		TfaFork['id'],
		{ node: () => string; a: () => string; aTint: string; b: () => string; bTint: string }
	> = {
		relic: {
			node: m.campaign_tfa_branch_relic_node,
			a: m.campaign_tfa_branch_relic_a,
			aTint: GOLD,
			b: m.campaign_tfa_branch_relic_b,
			bTint: BLUE
		},
		ichtaca: {
			node: m.campaign_tfa_branch_ichtaca_node,
			a: m.campaign_tfa_branch_ichtaca_a,
			aTint: GREEN,
			b: m.campaign_tfa_branch_ichtaca_b,
			bTint: VIOLET
		},
		bond: {
			node: m.campaign_tfa_branch_bond_node,
			a: m.campaign_tfa_branch_bond_a,
			aTint: GREEN,
			b: m.campaign_tfa_branch_bond_b,
			bTint: VIOLET
		},
		alejandro: {
			node: m.campaign_tfa_branch_alejandro_node,
			a: m.campaign_tfa_branch_alejandro_a,
			aTint: GREEN,
			b: m.campaign_tfa_branch_alejandro_b,
			bTint: VIOLET
		}
	};

	/** A fork lit to the side more plays took; the hover shows both counts. A fork known only from
	 *  Extra stays neutral in log-only mode so the map keeps its shape. */
	function cell(f: TfaFork): BranchCell {
		const def = FORK[f.id];
		const lead = ctx.logOnly && f.nonLog ? null : f.lead;
		if (!lead)
			return {
				glyph: '○',
				sub: '—',
				dim: true,
				tint: NEUTRAL,
				tooltip: `${def.node()} — ${m.campaign_tfa_branch_none()}`
			};
		return {
			glyph: '●',
			sub: lead === 'a' ? def.a() : def.b(),
			tint: lead === 'a' ? def.aTint : def.bTint,
			tooltip: m.campaign_tfa_branch_tip({
				node: def.node(),
				a: def.a(),
				ac: f.a.total,
				b: def.b(),
				bc: f.b.total
			})
		};
	}

	const t = $derived(tfa?.threadsOfFate);
	const nodes = $derived<BranchCell[]>([
		...(t?.forks ?? []).map(cell),
		t?.forgingOwnPath.total
			? {
					glyph: '★',
					sub: m.campaign_tfa_branch_path_forge(),
					tint: FORGE,
					tooltip: m.campaign_tfa_branch_forge_tip({ n: t.forgingOwnPath.total })
				}
			: {
					glyph: '○',
					sub: m.campaign_tfa_branch_path_stay(),
					dim: true,
					tint: NEUTRAL,
					tooltip: m.campaign_tfa_branch_path_stay_tip()
				}
	]);
	const decided = $derived(nodes.some((n) => !n.dim));
</script>

<ScenarioInfo
	{ctx}
	showPlays
	headerCards={[TFA_CARD.relic, TFA_CARD.ichtaca, TFA_CARD.alejandro]}
	empty={decided ? null : m.campaign_tfa_threads_empty()}
>
	{#snippet stats()}
		<div>
			<SectionLabel variant="heading" align="center">{m.campaign_tfa_branch_label()}</SectionLabel>
			<div class="flex justify-center">
				<IconTrack items={nodes} size="1.2rem" cellWidth="5.5em">
					{#snippet icon(it)}
						<span class="text-lg leading-none">{it.glyph}</span>
					{/snippet}
					{#snippet sub(it)}
						<span class="text-[0.7rem]">{it.sub}</span>
					{/snippet}
				</IconTrack>
			</div>
		</div>
	{/snippet}
</ScenarioInfo>
