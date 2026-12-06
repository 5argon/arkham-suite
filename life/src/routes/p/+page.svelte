<!-- @component Your own profiles. With `?gd=<id>` or `?dr=<id>.<rlkey>` it is instead the short link
to someone's hosted profile: it downloads afresh and moves to that profile's page. -->
<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Button, FaIconType, MarginFull } from '@5argon/arkham-life-ui';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { HOSTED_SERVICES, hostedSourceFromQuery } from '$lib/viewer/hosted-source';
	import { viewer } from '$lib/viewer/viewer.svelte';

	/** The query names a hosted profile, well-formed or not. */
	const isShortLink = $derived(HOSTED_SERVICES.some((s) => page.url.searchParams.has(s)));

	afterNavigate(() => {
		if (!isShortLink) return;
		const source = hostedSourceFromQuery(page.url.searchParams);
		if (!source) {
			goto('/p/view', { replaceState: true });
			return;
		}
		// The profile's page shows how the download went.
		viewer.downloadHosted(source, true).catch(() => {});
		goto(`/p/${source.service}/${source.id}`, { replaceState: true });
	});
</script>

{#if isShortLink}
	<MarginFull>
		<div class="text-primary-400 flex items-center justify-center gap-2 py-16 text-sm">
			<Spinner />
			{m.viewer_downloading()}
		</div>
	</MarginFull>
{:else}
	<ProfilesPage
		title={m.framework_page_view_title()}
		description={m.framework_page_view_description()}
		guide="/guides/profiles/view"
	>
		{#snippet children(doc)}
			<div class="mb-6 flex flex-wrap justify-center gap-3">
				<Button
					label={m.framework_page_compile_title()}
					icon={FaIconType.Export}
					onClick="/p/compile"
				/>
				<Button label={m.viewer_page_title()} icon={FaIconType.Import} onClick="/p/view" />
			</div>
			<ProfileList {doc}>
				{#snippet actions(uid)}
					<Button
						label={m.framework_page_view()}
						icon={FaIconType.ExternalLink}
						onClick={`/p/private/${uid}`}
					/>
				{/snippet}
			</ProfileList>
		{/snippet}
	</ProfilesPage>
{/if}
