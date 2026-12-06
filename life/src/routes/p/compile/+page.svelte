<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import CompileButtons from '$lib/components/profiles/CompileButtons.svelte';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';
</script>

<ProfilesPage
	title={m.framework_page_compile_title()}
	description={m.framework_page_compile_description()}
	guide="/guides/profiles/compile"
>
	{#snippet children(doc)}
		<div class="mb-6 flex justify-center">
			<Button label={m.framework_page_view_title()} icon={FaIconType.Magnify} onClick="/p/view" />
		</div>
		<ProfileList {doc}>
			{#snippet actions(uid)}
				<CompileButtons {uid} />
			{/snippet}
		</ProfileList>
	{/snippet}
</ProfilesPage>
