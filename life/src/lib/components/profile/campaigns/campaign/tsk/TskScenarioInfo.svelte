<!-- @component A TSK scenario passport: the Key at stake and the Coterie cast, Keys won, and a per-variant table with each variant's most recent route (no route under log-only, since its time tiers come from the Extra tab). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import type { CampaignTsk } from '$lib/campaign/campaigns/tsk/profile';
	import {
		levelHasNoOutcome,
		resolutionsReachableInLevel
	} from '$lib/campaign/campaigns/tsk/rules';
	import {
		isVersionLogInferable,
		resolutionsReachableIn,
		scenarioCoterie,
		scenarioReference,
		versionTableLabel
	} from '$lib/campaign/campaigns/tsk/solver';
	import { toVersionRow, type VersionRow } from '$lib/campaign/stats/version-stats';

	import { scenarioMeta } from '$lib/campaign/utils/scenario-meta';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';

	import * as m from '$lib/paraglide/messages.js';
	import CornerStat from '../CornerStat.svelte';
	import ScenarioInfo, { type HeaderCard } from '../ScenarioInfo.svelte';
	import VersionBreakdown from '../VersionBreakdown.svelte';
	import RoutingTrack from './RoutingTrack.svelte';

	let {
		blob: tsk,
		ctx,
		stats,
		children: below
	}: CampaignWidgetProps<CampaignTsk> & { stats?: Snippet; children?: Snippet } = $props();

	const scenarioId = $derived(ctx.scenario ?? '');
	const ref = $derived(scenarioReference(scenarioId));
	const stat = $derived(ctx.scenarios?.scenarios.find((s) => s.scenario === scenarioId) ?? null);
	const hasOutcome = $derived(!!(stat?.succeed || stat?.failed));
	const coterie = $derived(scenarioCoterie(scenarioId, tsk?.recentVersion[scenarioId]));
	const headerCards = $derived<HeaderCard[]>([
		...(ref?.keyCardCode ? [{ code: ref.keyCardCode, label: ref.keyName }] : []),
		...coterie.map((c): HeaderCard => ({ code: c.code, tone: 'danger', objectTop: true }))
	]);

	const keyStat = $derived(tsk?.keyObtained[scenarioId] ?? null);
	const keyTip = $derived(
		keyStat?.obtained.total
			? m.campaign_tsk_info_key_won_tip({ key: ref?.keyName ?? '', count: keyStat.obtained.total })
			: m.campaign_tsk_info_key_never({ key: ref?.keyName ?? '' })
	);

	const variantRows = $derived.by((): VersionRow[] => {
		if (!ref) return [];
		const resolutionIds = stat?.resolutions.length
			? stat.resolutions
			: (scenarioMeta(ctx.family, scenarioId)?.resolutions ?? []);
		// Under log-only only versions can come from the log; time tiers are Extra.
		const versions = (stat?.versions ?? []).filter((vs) => !ctx.logOnly || vs.kind === 'version');
		return versions.map((vs) => {
			const isVersion = vs.kind === 'version';
			return {
				...toVersionRow(vs, {
					label: isVersion
						? (versionTableLabel(scenarioId, vs.value) ?? vs.value)
						: (ref.levels.find((o) => o.id === vs.value)?.label ?? vs.value),
					badge: isVersion ? m.campaign_tsk_info_kind_version() : m.campaign_tsk_info_kind_tier(),
					resolutionIds: isVersion
						? resolutionsReachableIn(scenarioId, vs.value, resolutionIds)
						: resolutionsReachableInLevel(vs.value, resolutionIds)
				}),
				noOutcome: !isVersion && levelHasNoOutcome(vs.value)
			};
		});
	});
	/** Whether the log tells this scenario's version (Dancing Mad's), so its table shows under
	 *  log-only. */
	const versionInLog = $derived(isVersionLogInferable(scenarioId));
	const showVariants = $derived(
		variantRows.length > 0 && ctx.config.hideVariants !== true && (!ctx.logOnly || versionInLog)
	);
</script>

{#snippet routeCell(r: VersionRow)}
	<RoutingTrack
		route={tsk?.variantRoutes[scenarioId]?.[r.id] ?? null}
		highlight={scenarioId}
		nowrap
	/>
{/snippet}

{#if ref}
	<ScenarioInfo {ctx} location={ref.location} {headerCards} showPlays {stats}>
		{#snippet headerMeta()}
			{#if ref.keyName}
				<p class="text-primary-600 dark:text-primary-300 mt-0.5 text-xs">
					{m.campaign_tsk_info_key()} <span class="font-semibold">{ref.keyName}</span>
				</p>
			{/if}
			{#if coterie.length}
				<p class="text-primary-600 dark:text-primary-300 mt-0.5 text-xs">
					{m.campaign_tsk_info_red_coterie()}
					<span class="font-semibold">{coterie.map((c) => c.name).join(' · ')}</span>
				</p>
			{/if}
		{/snippet}

		{#snippet cornerExtra()}
			{#if keyStat}
				<CornerStat
					tally={keyStat.obtained}
					label={m.campaign_tsk_info_key_won()}
					tip={keyTip}
					class="text-black dark:text-white"
				>
					{#snippet icon()}<span class="text-secondary-500"><FaIcon icon={FaIconType.Key} /></span
						>{/snippet}
				</CornerStat>
			{/if}
		{/snippet}

		{#if showVariants}
			<VersionBreakdown
				rows={variantRows}
				logOnly={ctx.logOnly}
				versionFromLog={versionInLog}
				showSucceedFailed={hasOutcome}
				showPlays={!hasOutcome}
				versionLabel={m.campaign_tsk_info_col_variant()}
				playsLabel={m.campaign_tsk_info_col_runs()}
				extraLabel={ctx.logOnly ? undefined : m.campaign_tsk_info_col_recent_route()}
				extra={ctx.logOnly ? undefined : routeCell}
			/>
		{/if}
		{@render below?.()}
	</ScenarioInfo>
{/if}
