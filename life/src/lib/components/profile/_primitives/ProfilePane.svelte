<!-- @component A profile page body: the navigation band, then once the payload is ready the page (or the notice that replaces it), then a way back to the top. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { BorderedContainer, Button, FaIconType, HelpParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import ProfileNavBand from '../_framework/ProfileNavBand.svelte';
	import { getProfileContext } from '../_framework/profile-context';
	import { profileCrumbs, type NavGroup } from '../_framework/profile-nav';
	import CategoryHiddenNotice from './CategoryHiddenNotice.svelte';

	let {
		title,
		deckDerived = false,
		unknown = null,
		nav,
		children
	}: {
		title: string;
		/** Replaced by a notice when the profile shows campaign categories only. */
		deckDerived?: boolean;
		/** Shown instead of the page, e.g. for a slug that resolves to nothing. */
		unknown?: string | null;
		/** The pages one step away, shown in the navigation band. */
		nav?: (data: ProfilePayload, base: string) => NavGroup[];
		/** Gets the payload and the profile's URL prefix. */
		children: Snippet<[ProfilePayload, string]>;
	} = $props();

	const ctx = getProfileContext();
	const hidden = $derived(!!ctx.payload?.settings.campaignCategoriesOnly && deckDerived);
</script>

<svelte:head><title>{title}</title></svelte:head>

{#if ctx.payload}
	<ProfileNavBand
		subject={ctx.payload.subject}
		base={ctx.base}
		crumbs={profileCrumbs(page.url.pathname, ctx.base, ctx.payload)}
		groups={hidden || unknown ? [] : (nav?.(ctx.payload, ctx.base) ?? [])}
		current={page.url.pathname}
	/>
	{#if hidden}
		<CategoryHiddenNotice />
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
