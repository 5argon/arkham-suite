<!-- @component A profile page body: the navigation band, then once the payload is ready the page (or the notice that replaces it while the profile's settings hide what it needs), then a way back to the top. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { BorderedContainer, Button, FaIconType, HelpParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { shows, type PageNeeds } from '$lib/campaign/profile/profile-settings';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import ProfileNavBand from '../_framework/ProfileNavBand.svelte';
	import { getProfileContext } from '../_framework/profile-context';
	import { profileCrumbs, type NavGroup } from '../_framework/profile-nav';
	import CategoryHiddenNotice from './CategoryHiddenNotice.svelte';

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
	/** Why the page is hidden, or null while it shows. */
	const hiddenText = $derived.by((): string | null => {
		const settings = ctx.payload?.settings;
		if (!settings || shows(needs, settings)) return null;
		if (needs === 'either') return m.framework_everything_hidden();
		if (needs === 'standalones' && !settings.hideCampaigns)
			return m.framework_standalones_untracked();
		return settings.hidePlayerCards && (needs === 'playerCards' || needs === 'both')
			? m.framework_player_cards_hidden()
			: m.framework_campaigns_hidden();
	});
	const hidden = $derived(hiddenText !== null);
</script>

<svelte:head><title>{title}</title></svelte:head>

{#if ctx.payload}
	<ProfileNavBand
		subject={ctx.payload.subject}
		base={ctx.base}
		profiles={ctx.profiles}
		host={ctx.host}
		crumbs={profileCrumbs(page.url.pathname, ctx.base, ctx.payload)}
		groups={hidden || unknown ? [] : (nav?.(ctx.payload, ctx.base) ?? [])}
		{chooser}
		current={page.url.pathname}
	/>
	{#if hiddenText !== null}
		<CategoryHiddenNotice text={hiddenText} />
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
