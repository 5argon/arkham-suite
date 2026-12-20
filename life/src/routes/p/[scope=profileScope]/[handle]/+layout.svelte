<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import {
		BorderedContainer,
		Button,
		FaIcon,
		FaIconType,
		HelpParagraph,
		MarginFull,
		Modal
	} from '@5argon/arkham-life-ui';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import NoDatabaseNotice from '$lib/components/NoDatabaseNotice.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { setProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { LogSheetViewer } from '$lib/components/profile/_framework/log-sheet-viewer.svelte';
	import { CountedPlays } from '$lib/components/profile/_framework/counted-plays.svelte';
	import CountedPlaysModal from '$lib/components/profile/_framework/CountedPlaysModal.svelte';
	import CampaignLogModal from '$lib/components/campaign/log-sheet/CampaignLogModal.svelte';
	import { countTaboo } from '$lib/campaign/utils/card-forms';
	import { shownSettings } from '$lib/campaign/profile/profile-settings';
	import * as features from '$lib/features';
	import { preloader } from '$lib/preload/preloader.svelte';
	import { parseProfileHandle, profileHandle } from '$lib/profile/profile-handle';
	import type { ProfileScope } from '$lib/profile/profile-scope';
	import type { ProfileSubject } from '$lib/profile/profile-types';
	import { soloSubjectKey } from '$lib/profile/play-mode';
	import { resolveProfileSettings } from '$lib/campaign/profile/profile-settings';
	import { usePageToolbar } from '$lib/components/page-toolbar.svelte';
	import { isHostedService } from '$lib/viewer/hosted-source';
	import { viewer } from '$lib/viewer/viewer.svelte';
	import { hideCampaignsAt, spoilerMode, useOpenProfile } from '$lib/viewer/spoiler-mode.svelte';

	const { children }: { children: Snippet } = $props();

	// Bring in the profile someone else's pages show: the opened file from this browser, or the
	// hosted file, downloaded once per page load. Then make its sub-profiles ready too, so switching
	// to one is instant.
	afterNavigate(() => {
		const { scope, handle } = page.params as { scope: ProfileScope; handle: string };
		const { main } = parseProfileHandle(handle);
		const warm = () => preloader.warmViewed(scope, main);
		if (isHostedService(scope))
			viewer.downloadHosted({ service: scope, id: main }).then(warm, () => {});
		else if (scope !== 'private') warm();
	});

	// `private`: a roster member or play group, built from the database. Any other scope: someone
	// else's `.ahlifepro`, read-only, from the viewer. Either can show one of its sub-profiles in its
	// place.
	const scope = $derived((page.params as { scope: ProfileScope }).scope);
	const handle = $derived((page.params as { handle: string }).handle);
	const isReadOnly = $derived(scope !== 'private');
	const base = $derived(`/p/${scope}/${handle}`);
	const main = $derived(parseProfileHandle(handle).main);
	const sub = $derived(parseProfileHandle(handle).sub);
	const solo = $derived(parseProfileHandle(handle).solo);
	/** Someone else's file this profile shows, once it is here. */
	const viewed = $derived(isReadOnly ? viewer.fileOf(scope, main) : null);
	const hosted = $derived(
		isHostedService(scope) ? viewer.hostedState({ service: scope, id: main }) : undefined
	);
	/** Someone else's file is still on its way. */
	const waiting = $derived(isHostedService(scope) && (!hosted || hosted.status === 'downloading'));
	/** The profile's own subject, then its sub-profiles'. */
	const subjects = $derived(
		isReadOnly ? viewer.subjects(viewed) : databaseStore.profileSubjects(main)
	);
	/** Whether a player of this profile has a solo play view: in the database, when it keeps them; in someone
	 *  else's file, when it carries theirs. */
	const hasSolo = (subject: ProfileSubject): boolean =>
		subject.kind === 'player' &&
		(isReadOnly
			? !!viewed && viewer.hasSolo(viewed, subject.playerCode)
			: !!databaseStore.doc &&
				resolveProfileSettings(databaseStore.doc.profileSettings).separateSolo);
	/** Each profile's pages, in its solo play view while this one is in its own and it has one. */
	const profiles = $derived(
		subjects.map((subject, i) => ({
			subject,
			base: `/p/${scope}/${profileHandle(main, i ? subject.playerCode : null, solo && hasSolo(subject))}`
		}))
	);
	/** The subject whose pages show. */
	const shownSubject = $derived(
		subjects.find((s) => s.playerCode === (sub ?? main)) ?? subjects[0] ?? null
	);
	/** The switch between the subject's own view and its solo play view, when it has one. */
	const soloSwitch = $derived(
		shownSubject && hasSolo(shownSubject)
			? { on: solo, other: `/p/${scope}/${profileHandle(main, sub, !solo)}` }
			: null
	);
	/** The list this profile is in. */
	const list = $derived(
		isReadOnly
			? { href: '/p/view', label: m.viewer_page_title() }
			: { href: '/p', label: m.framework_page_all_profiles() }
	);

	/** The profile's payload with its own settings, before what this build and the viewer show. */
	const built = $derived.by(() => {
		const found =
			(sub !== null && !profiles.some((p) => p.base === base)) || (solo && !soloSwitch)
				? null
				: isReadOnly
					? viewed && viewer.payload(viewed, sub, solo ? 'solo' : null)
					: databaseStore.doc
						? databaseStore.getProfilePayload(solo ? soloSubjectKey(sub ?? main) : (sub ?? main))
						: null;
		// The card forms follow the shown profile's taboo setting; they are kept apart for each, so a
		// switch between profiles never mixes them.
		countTaboo(
			found?.settings.tabooVersions ?? 'regular',
			found?.settings.respectDeckTaboo === true
		);
		return found;
	});
	/** The profile shows campaigns in this build, before the viewer's spoiler mode. */
	const hasCampaigns = $derived(!!built && shownSettings(built.settings, features).showCampaigns);
	const payload = $derived(
		built && {
			...built,
			settings: shownSettings(built.settings, features, {
				hideCampaigns: spoilerMode.hideCampaigns
			})
		}
	);
	const campaignsHiddenByViewer = $derived(hasCampaigns && spoilerMode.hideCampaigns);
	/** In the solo play view, when the profile counts true solo apart: the same pages over the player's
	 *  true solo plays alone, which a widget's True Solo Only shows. */
	const trueSolo = $derived.by(() => {
		if (!payload?.soloView || !payload.settings.separateTrueSolo) return null;
		const found = isReadOnly
			? viewed && viewer.payload(viewed, sub, 'trueSolo')
			: databaseStore.doc
				? databaseStore.getProfilePayload(soloSubjectKey(sub ?? main, 'trueSolo'))
				: null;
		return found && { ...found, settings: payload.settings };
	});
	/** The profile waits behind the spoiler warning: its campaigns show, and the warning was never
	 *  agreed to in this browser. */
	const warn = $derived(!!payload?.settings.showCampaigns && !spoilerMode.agreed);
	useOpenProfile({
		get base() {
			return base;
		},
		get campaignsShown() {
			return !!payload?.settings.showCampaigns;
		},
		get campaignsHidden() {
			return campaignsHiddenByViewer;
		}
	});
	const logSheet = new LogSheetViewer(() => payload?.logSheets ?? {});
	const countedPlays = new CountedPlays(() => payload);
	setProfileContext({
		get payload() {
			return payload;
		},
		get base() {
			return base;
		},
		get profiles() {
			return profiles.length > 1 ? profiles : [];
		},
		get host() {
			return sub === null ? null : (profiles[0] ?? null);
		},
		get solo() {
			return soloSwitch;
		},
		get trueSolo() {
			return trueSolo;
		},
		get campaignsHiddenByViewer() {
			return campaignsHiddenByViewer;
		},
		logSheet,
		countedPlays
	});

	const tail = $derived(page.url.pathname.slice(base.length).split('/').filter(Boolean));
	const customizeHref = $derived(`${page.url.pathname.replace(/\/$/, '')}/customize`);
	/** Every page but the standalones list and a Major League Arkham season's (always its season's
	 *  own layout), in a build with widget editing, unless pages are held to their default layouts. */
	const isCustomizable = $derived(
		features.widgetEditing &&
			(tail[0] !== 'standalones' || (tail.length > 2 && tail[1] !== 'mla')) &&
			!payload?.settings.alwaysDefaultLayouts
	);

	// Tools act on the page rather than being part of it, so they sit in the title bar and the page
	// looks the same as it does to anyone else.
	usePageToolbar(tools);

	const tool =
		'flex items-center gap-1.5 rounded px-2 py-1 font-medium hover:bg-primary-400/20 dark:hover:bg-primary-800/40';
</script>

{#snippet tools()}
	<a href={list.href} class={tool}>← {list.label}</a>
	<div class="flex items-center gap-2">
		{#if !isReadOnly && databaseStore.profileStatus === 'updating'}
			<span class="text-primary-500 flex items-center gap-1 text-xs">
				<Spinner size="sm" />
				{m.framework_page_updating()}
			</span>
		{/if}
		{#if !isReadOnly && isCustomizable}
			<a href={customizeHref} class="{tool} text-secondary-700 dark:text-secondary-300">
				<FaIcon icon={FaIconType.Edit} />
				{m.framework_page_customize_this_page()}
			</a>
		{/if}
	</div>
{/snippet}

{#snippet body()}
	{#if !payload && solo && profiles.length}
		<BorderedContainer>
			<div class="flex flex-col items-center gap-3 p-8 text-center">
				<HelpParagraph>{m.framework_page_solo_not_found()}</HelpParagraph>
				<Button
					highlighted
					label={shownSubject?.name || m.common_unknown_profile()}
					onClick={`/p/${scope}/${profileHandle(main, sub)}`}
				/>
			</div>
		</BorderedContainer>
	{:else if !payload && sub !== null && profiles.length}
		<BorderedContainer>
			<div class="flex flex-col items-center gap-3 p-8 text-center">
				<HelpParagraph>{m.framework_page_sub_profile_not_found()}</HelpParagraph>
				<Button
					highlighted
					label={profiles[0].subject.name || m.common_unknown_profile()}
					onClick={profiles[0].base}
				/>
			</div>
		</BorderedContainer>
	{:else if !payload && (isReadOnly || sub !== null)}
		<BorderedContainer>
			<div class="flex flex-col items-center gap-3 p-8 text-center">
				<HelpParagraph
					>{isReadOnly
						? m.viewer_profile_not_open()
						: m.framework_page_sub_profile_not_found()}</HelpParagraph
				>
				<Button highlighted label={list.label} onClick={list.href} />
			</div>
		</BorderedContainer>
	{:else if !warn}
		{@render children()}
	{/if}
	<!-- The page waits until the warning is answered: its overlay would let the widgets show
	     through. -->
	<Modal isOpen={warn} locked onClose={() => {}} title={m.framework_spoiler_title()} maxWidth="sm">
		<div class="text-sm text-black dark:text-white">{m.framework_spoiler_body()}</div>
		{#snippet footer()}
			<div class="flex flex-wrap justify-end gap-2">
				<Button label={m.framework_spoiler_leave()} onClick={list.href} />
				{#if payload?.settings.showPlayerCards || payload?.settings.showInvestigators}
					<Button label={m.framework_spoiler_hide()} onClick={() => hideCampaignsAt(base)} />
				{/if}
				<Button
					label={m.framework_show_campaigns()}
					highlighted
					onClick={() => spoilerMode.agree()}
				/>
			</div>
		{/snippet}
	</Modal>
{/snippet}

<MarginFull>
	{#if !isReadOnly}
		<DatabaseGate>
			{#snippet empty()}
				<NoDatabaseNotice message={m.framework_page_no_database_see_profile()} />
			{/snippet}
			{@render body()}
		</DatabaseGate>
	{:else if waiting}
		<div class="text-primary-400 flex items-center justify-center gap-2 py-16 text-sm">
			<Spinner />
			{hosted ? m.viewer_downloading() : m.framework_loading()}
		</div>
	{:else if hosted?.status === 'error'}
		<BorderedContainer>
			<div class="flex flex-col items-center gap-3 p-8 text-center">
				<ErrorNotice>{hosted.error}</ErrorNotice>
				<Button highlighted label={list.label} onClick={list.href} />
			</div>
		</BorderedContainer>
	{:else}
		{@render body()}
	{/if}
</MarginFull>

<CountedPlaysModal viewer={countedPlays} />

<CampaignLogModal
	isOpen={logSheet.viewing !== null}
	onClose={logSheet.close}
	title={logSheet.viewing?.title ?? ''}
	sheets={logSheet.sheets}
	values={logSheet.viewing?.values ?? new Map()}
/>
