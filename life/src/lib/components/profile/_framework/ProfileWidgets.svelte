<!-- @component Renders a pane's widget rows, those on screen first; a split row sits side by side when there is room. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate, snapshot } from '$app/navigation';
	import { navigating } from '$app/state';
	import type { InvestigatorStatSlug } from '$lib/campaign/profile/investigator-stat-slugs';
	import type { ProfileRow, WidgetSlot } from '$lib/campaign/profile/profile-settings';
	import { WIDGET_BY_ID, isHiddenWidget } from '$lib/campaign/profile/profile-widgets';
	import type { WidgetDef } from '$lib/campaign/profile/widget-def';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import { standaloneKey } from '$lib/campaign/standalones/define';
	import { playableAsSideStory } from '$lib/campaign/standalones/standalone-difficulties';
	import { unplayedStandaloneStat } from '$lib/campaign/outcomes/standalone-archives';
	import { parseStandaloneKey } from '$lib/campaign/profile/widgets/standalone/layout';
	import WidgetFrame from '../_primitives/WidgetFrame.svelte';
	import { hold, widgetOf, widgetOnScreen, type WidgetPlace } from './widget-anchor';
	import { WidgetFill } from './widget-fill.svelte';
	import type { RenderContext } from './widget-renderer';
	import { chapterSearch } from './tracked-chapter';
	import { WIDGET_RENDERERS, defaultWidgetTitle } from './widget-renderers';
	import StandaloneScopeSwitch from './StandaloneScopeSwitch.svelte';
	import { standaloneScope } from './standalone-scope.svelte';
	import SoloScopeSwitch from './SoloScopeSwitch.svelte';
	import { soloScope } from './solo-scope.svelte';
	import { getProfileContext } from './profile-context';

	let {
		rows,
		payload,
		campaign = null,
		standalone = null,
		classFilter = null,
		stat = null,
		investigator = null,
		card = null,
		soloSwitch = false
	}: {
		rows: ProfileRow[];
		payload: ProfilePayload;
		/** Set on a campaign detail page. */
		campaign?: { slug: string; family: string } | null;
		/** Set on a standalone page: its page key (`side.the_eternal_slumber`). */
		standalone?: string | null;
		/** Set on a class detail page. */
		classFilter?: string | null;
		/** Set on a by-stat page of the investigators. */
		stat?: InvestigatorStatSlug | null;
		/** Set on an investigator's page: their canonical printing. */
		investigator?: string | null;
		/** Set on a player card's page: its canonical code. */
		card?: string | null;
		/** A top page of a section: in the solo play view, when the profile counts true solo apart,
		 *  every widget can show the player's true solo plays alone. */
		soloSwitch?: boolean;
	} = $props();

	const profile = getProfileContext();

	const family = $derived(campaign?.family ?? null);
	const settings = $derived(payload.settings);
	const campaignLogOnly = $derived(
		campaign ? settings.campaignLogOnly?.[campaign.slug] === true : false
	);
	const achievements = $derived(
		payload.achievements.families.find((f) => f.family === family)?.achievements ?? []
	);
	const scenarios = $derived(payload.scenarios.find((s) => s.family === family) ?? null);
	const scenariosFromLog = $derived(
		payload.scenariosFromLog.find((s) => s.family === family) ?? null
	);
	/** How it was played counts both by nature; its decks are Standalone Mode's alone. */
	const UNSCOPED = ['standaloneSources', 'standaloneDeckXp'];
	const standaloneParsed = $derived(standalone ? parseStandaloneKey(standalone) : null);
	/** A Scenario Pack is played in Standalone Mode or as a side-story, which the profile can count
	 *  apart: every widget of its page but how it was played, and the Standalones home widgets that say
	 *  so, then carry the switch. One that can't be a side-story has nothing to count apart. */
	const scopable = (def: WidgetDef): boolean =>
		settings.separateStandaloneMode &&
		(def.standaloneScoped === true ||
			(!!standaloneParsed &&
				playableAsSideStory(standaloneParsed.catalogue, standaloneParsed.scenario) &&
				!UNSCOPED.includes(def.id)));
	/** The page's widgets carry the True Solo Only switch: a top page in a solo play view that counts
	 *  true solo apart. */
	const soloScopable = $derived(soloSwitch && !!profile?.trueSolo);
	const blobs = $derived(
		standalone
			? {
					all: (payload.standaloneBespoke as Record<string, unknown>)[standalone] ?? null,
					mode: (payload.standaloneModeOnlyBespoke as Record<string, unknown>)[standalone] ?? null
				}
			: null
	);
	const campaignBlob = $derived(
		family ? ((payload.campaignBespoke as Record<string, unknown>)[family] ?? null) : null
	);
	/** A scenario not played yet has its page too, with nothing played. */
	function standaloneStatOf(modeOnly: boolean) {
		if (!standalone || !standaloneParsed) return null;
		const played = (modeOnly ? payload.standaloneModeOnly : payload.standalones).find(
			(s) => standaloneKey(s.catalogueCode, s.scenario) === standalone
		);
		return played ?? unplayedStandaloneStat(standaloneParsed.catalogue, standaloneParsed.scenario);
	}

	/** Leaves out a widget whose renderer skips this page, one the profile's settings hide, and in
	 *  log-only mode one whose every number comes from outside the campaign log; a split row that
	 *  loses one half becomes full, an empty one goes. */
	const visibleRows = $derived.by((): ProfileRow[] => {
		const keep = (slot: WidgetSlot | null): WidgetSlot | null => {
			if (!slot) return null;
			if (isHiddenWidget(slot.id, settings)) return null;
			const def = WIDGET_BY_ID[slot.id];
			if (!def) return slot;
			const c = context(slot, def);
			if (def.nonLog === 'full' && c.ctx.logOnly) return null;
			return WIDGET_RENDERERS[slot.id]?.skip?.(c) ? null : slot;
		};
		return rows.flatMap((row): ProfileRow[] => {
			if (row.kind === 'full') {
				const slot = keep(row.slot);
				return slot ? [{ kind: 'full', slot }] : [];
			}
			const left = keep(row.left);
			const right = keep(row.right);
			if (left && right) return [{ kind: 'split', left, right }];
			return left || right ? [{ kind: 'full', slot: left ?? right }] : [];
		});
	});

	const rowKey = (row: ProfileRow): string =>
		row.kind === 'full' ? `full:${row.slot?.id}` : `split:${row.left?.id}|${row.right?.id}`;

	let rowsElement: HTMLElement;
	const fill = new WidgetFill(
		() => rowsElement,
		() => visibleRows.map(rowKey)
	);
	let stopHold = () => {};
	/** Draws the page starting from a widget `place` scrolls to, or from where it is scrolled. */
	async function draw(target: HTMLElement | null, place: () => void = () => {}) {
		stopHold();
		if (!(await fill.screen(target, place))) return;
		if (target) stopHold = hold(place, rowsElement);
		void fill.rest();
	}
	function drawFromHash() {
		const target = widgetOf(decodeURIComponent(location.hash.slice(1)), rowsElement);
		void draw(target, () => target?.scrollIntoView());
	}

	/** Going back returns to the widget that was on screen. */
	let returned = false;
	let notReturned: number | undefined;
	snapshot<WidgetPlace | null>({
		capture: () => (window.scrollY > 0 ? widgetOnScreen(0) : null),
		restore: (was) => {
			const target = was && widgetOf(was.id, rowsElement);
			if (!target) return;
			returned = true;
			cancelAnimationFrame(notReturned!);
			void draw(target, () => window.scrollBy(0, target.getBoundingClientRect().top - was.at));
		}
	});
	onMount(() => {
		// The first page shows its widgets after the navigation is over, once the profile is read.
		if (!navigating.to && !returned) drawFromHash();
		return () => {
			fill.stop();
			stopHold();
		};
	});
	afterNavigate(({ type }) => {
		// Its place is restored right after this, unless nothing was kept.
		if (type === 'popstate') notReturned = requestAnimationFrame(() => void draw(null));
		else drawFromHash();
	});

	function context(slot: WidgetSlot, def: WidgetDef): RenderContext {
		const modeOnly = scopable(def) && standaloneScope.modeOnly;
		// True Solo Only shows the page over the player's true solo plays alone.
		const shown = soloScopable && soloScope.trueSoloOnly ? profile.trueSolo! : payload;
		const logOnly =
			settings.logOnly === true || campaignLogOnly || slot.config?.ignoreNonLog === true;
		return {
			payload: shown,
			def,
			slot,
			family,
			classFilter,
			stat,
			investigator,
			card,
			blob: blobs ? (modeOnly ? blobs.mode : blobs.all) : campaignBlob,
			modeOnly,
			ctx: {
				family,
				scenario: def.scenario ?? null,
				scenarios: logOnly ? scenariosFromLog : scenarios,
				achievements,
				logOnly,
				config: slot.config ?? {},
				standalone: standaloneStatOf(modeOnly),
				refractions: family ? (shown?.refractionUsage?.[family] ?? []) : []
			},
			slice: (list) => (family ? list.filter((x) => x.family === family) : list),
			pick: (list) => (family ? (list.find((x) => x.family === family) ?? null) : null)
		};
	}
</script>

{#snippet widgetBody(slot: WidgetSlot, shown: boolean)}
	{@const def = WIDGET_BY_ID[slot.id]}
	{@const renderer = WIDGET_RENDERERS[slot.id]}
	{#if def && renderer}
		{@const c = context(slot, def)}
		{@const Body = renderer.component}
		<WidgetFrame
			title={renderer.title?.(c) ?? defaultWidgetTitle(def, classFilter, stat, investigator)}
			slug={def.slug}
			image={def.image ?? null}
			scenario={def.scenario ?? null}
			search={chapterSearch(renderer.search?.(c) ?? null, c)}
		>
			{#if shown}
				{#if scopable(def) || soloScopable}
					<!-- Both switches stack close together, apart from the widget. -->
					<div class="mb-3 space-y-1.5">
						{#if scopable(def)}<StandaloneScopeSwitch />{/if}
						{#if soloScopable}<SoloScopeSwitch />{/if}
					</div>
				{/if}
				<Body {...renderer.props(c)} />
			{:else}
				<div class="widget-blank"></div>
			{/if}
		</WidgetFrame>
	{/if}
{/snippet}

<div bind:this={rowsElement} class="widget-rows mt-6 space-y-6">
	{#each visibleRows as row (rowKey(row))}
		{@const shown = fill.shows(rowKey(row))}
		{#if row.kind === 'full'}
			{#if row.slot}
				<div>{@render widgetBody(row.slot, shown)}</div>
			{/if}
		{:else}
			<div class="widget-split">
				<div>
					{#if row.left}{@render widgetBody(row.left, shown)}{/if}
				</div>
				<div>
					{#if row.right}{@render widgetBody(row.right, shown)}{/if}
				</div>
			</div>
		{/if}
	{/each}
</div>

<style>
	.widget-rows {
		/* Break on the content width, not the viewport. */
		container-type: inline-size;
	}
	/* Near a widget's usual height, so the page is about as long before they are drawn. */
	.widget-blank {
		height: 20rem;
	}
	.widget-split {
		/* One half-width slot: 34rem leaves ~512px of body, a 4-wide card row. The container floor
		   below is 2 × this + the 1.5rem gap − the 6rem bleed, with slack. */
		--widget-half-width: 34rem;
		display: grid;
		gap: 1.5rem;
		grid-template-columns: minmax(0, 1fr);
	}
	@container (min-width: 64rem) {
		.widget-split {
			grid-template-columns: var(--widget-half-width) var(--widget-half-width);
			justify-content: center;
			margin-inline: -3rem;
		}
	}
</style>
