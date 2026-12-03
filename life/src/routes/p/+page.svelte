<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { Button, FaIconType, Tabs } from '@5argon/arkham-life-ui';
	import CompileButtons from '$lib/components/profiles/CompileButtons.svelte';
	import CompiledNote from '$lib/components/profiles/CompiledNote.svelte';
	import ExternalProfiles from '$lib/components/profiles/ExternalProfiles.svelte';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';

	let activeTab = $state(0);
</script>

<ProfilesPage
	title={m.framework_page_profiles_title()}
	description={m.framework_page_profiles_description()}
>
	{#snippet children(doc)}
		<div class="mb-4">
			<Tabs
				direction="horizontal"
				activeTabIndex={activeTab}
				onTabChange={(i) => (activeTab = i)}
				tabs={[
					{ label: m.framework_page_tab_this_database() },
					{ label: m.framework_page_tab_external_profiles() }
				]}
			/>
		</div>

		{#if activeTab === 0}
			<ProfileList {doc}>
				{#snippet actions(uid)}
					<Button
						label={m.framework_page_private_profile()}
						icon={FaIconType.ExternalLink}
						onClick={`/p/private/${uid}`}
					/>
					<CompileButtons {uid} />
				{/snippet}
			</ProfileList>
			<CompiledNote />
		{:else}
			<ExternalProfiles />
		{/if}
	{/snippet}
</ProfilesPage>
