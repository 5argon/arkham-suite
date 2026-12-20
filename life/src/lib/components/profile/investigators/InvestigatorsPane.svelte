<!-- @component A page of the Investigators section: the section's navigation, with every investigator to choose from. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { investigatorsNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import { trackedProductList } from '$lib/campaign/utils/ownership';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import InvestigatorUsageView from './InvestigatorUsageView.svelte';

	let {
		title,
		unknown = null,
		investigator = null,
		children
	}: {
		title: string;
		/** Shown instead of the page, e.g. for a slug that resolves to nothing. */
		unknown?: string | null;
		/** Set on an investigator's page: their canonical printing. */
		investigator?: string | null;
		children: Snippet<[ProfilePayload]>;
	} = $props();

	const ctx = getProfileContext();
</script>

<ProfilePane
	{title}
	needs="investigators"
	{unknown}
	nav={(_, base) => investigatorsNav(base, investigator)}
	{children}
>
	{#snippet chooser(close)}
		{#if ctx.payload}
			<InvestigatorUsageView
				trackedProducts={trackedProductList(ctx.payload.settings.untrackedProducts)}
				filter={null}
				careers={ctx.payload.investigatorCareers}
				onpick={close}
				chooser
			/>
		{/if}
	{/snippet}
</ProfilePane>
