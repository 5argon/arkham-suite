<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';
</script>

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
			<Button
				label={m.framework_page_tab_external_profiles()}
				icon={FaIconType.Import}
				onClick="/p/external"
			/>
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
