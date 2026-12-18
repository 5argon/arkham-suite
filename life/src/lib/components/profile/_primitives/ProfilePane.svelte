<!-- @component A profile page body: the navigation band, then once the payload is ready the page (or the notice that replaces it while the profile's settings hide what it needs), then a way back to the top. -->
<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import { page } from '$app/state';
	import { BorderedContainer, Button, FaIconType, HelpParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { shows, type PageNeeds } from '$lib/campaign/profile/profile-settings';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import ProfileNavBand from '../_framework/ProfileNavBand.svelte';
	import { getProfileContext } from '../_framework/profile-context';
	import { profileCrumbs, type NavGroup } from '../_framework/profile-nav';
	import CategoryHiddenNotice from './CategoryHiddenNotice.svelte';
	import { playerCardsOnly } from '$lib/features';
	import { spoilerMode } from '$lib/viewer/spoiler-mode.svelte';

	let {
		title,
		needs,
		unknown = null,
		nav,
		chooser,
		children
	}: {
		title: string;
		/** What the page is read from; a notice replaces it while the profile's settings hide that. */
		needs: PageNeeds;
		/** Shown instead of the page, e.g. for a slug that resolves to nothing. */
		unknown?: string | null;
		/** The pages one step away, shown in the navigation band. */
		nav?: (data: ProfilePayload, base: string) => NavGroup[];
		/** What a `choose` group of the navigation opens in a modal; gets what closes it. */
		chooser?: Snippet<[() => void]>;
		/** Gets the payload and the profile's URL prefix. */
		children: Snippet<[ProfilePayload, string]>;
	} = $props();

	const ctx = getProfileContext();
	/** The page shows once the viewer stops hiding campaigns (a link straight to a campaign page). */
	const hiddenByViewer = $derived.by(() => {
		const settings = ctx.payload?.settings;
		return (
			!!settings &&
			ctx.campaignsHiddenByViewer &&
			!shows(needs, settings) &&
			shows(needs, { ...settings, showCampaigns: true })
		);
	});
	/** Someone else's profile: its settings can't be changed here, only told. */
	const readOnly = $derived((page.params as { scope?: string }).scope !== 'private');
	/** What can be missing, each said to the profile's owner and to anyone else. */
	const MISSING = {
		everything: [m.framework_everything_hidden, m.framework_everything_hidden_visitor],
		standalones: [m.framework_standalones_untracked, m.framework_standalones_untracked_visitor],
		playerCards: [m.framework_player_cards_hidden, m.framework_player_cards_hidden_visitor],
		investigators: [m.framework_investigators_hidden, m.framework_investigators_hidden_visitor],
		campaigns: [m.framework_campaigns_hidden, m.framework_campaigns_hidden_visitor]
	} as const;
	/** Why the page is hidden and what shows it, or null while it shows. */
	const notice = $derived.by((): ComponentProps<typeof CategoryHiddenNotice> | null => {
		const settings = ctx.payload?.settings;
		if (!settings || shows(needs, settings)) return null;
		if (hiddenByViewer)
			return {
				text: m.framework_campaigns_hidden_by_viewer(),
				action: { label: m.framework_show_campaigns(), onClick: () => spoilerMode.showCampaigns() }
			};
		// This build shows player cards always and has no campaigns yet: no setting turns them on.
		if (playerCardsOnly) return { text: m.framework_campaigns_coming_soon() };
		const missing =
			needs === 'any'
				? 'everything'
				: (needs === 'standalones' || needs === 'standaloneMode') &&
					  (settings.showCampaigns || ctx.campaignsHiddenByViewer)
					? 'standalones'
					: !settings.showPlayerCards &&
						  (needs === 'playerCards' || needs === 'campaignsAndPlayerCards')
						? 'playerCards'
						: !settings.showInvestigators &&
							  (needs === 'investigators' || needs === 'campaignsAndInvestigators')
							? 'investigators'
							: 'campaigns';
		const [owner, visitor] = MISSING[missing];
		return readOnly
			? { text: visitor() }
			: { text: owner(), action: { label: m.settings_title(), onClick: '/settings' } };
	});
	const hidden = $derived(notice !== null);
</script>

<svelte:head><title>{title}</title></svelte:head>

{#if ctx.payload}
	<ProfileNavBand
		subject={ctx.payload.subject}
		base={ctx.base}
		profiles={ctx.profiles}
		host={ctx.host}
		solo={ctx.solo}
		crumbs={profileCrumbs(page.url.pathname, ctx.base, ctx.payload)}
		groups={hidden || unknown ? [] : (nav?.(ctx.payload, ctx.base) ?? [])}
		{chooser}
		current={page.url.pathname}
	/>
	{#if notice !== null}
		<CategoryHiddenNotice {...notice} />
	{:else if unknown}
		<BorderedContainer
			><div class="p-8"><HelpParagraph>{unknown}</HelpParagraph></div></BorderedContainer
		>
	{:else}
		{@render children(ctx.payload, ctx.base)}
		<div class="mt-10 flex justify-center">
			<Button
				label={m.framework_page_back_to_top()}
				icon={FaIconType.ArrowUp}
				onClick={() => window.scrollTo({ top: 0 })}
			/>
		</div>
	{/if}
{/if}
