<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import * as m from '$lib/paraglide/messages.js';
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import CompileButtons from '$lib/components/profiles/CompileButtons.svelte';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';

	/** Back goes to View Profile when that is where the visitor came from, else home. */
	let fromViewProfile = $state(false);
	afterNavigate(({ from }) => {
		fromViewProfile = from?.url?.pathname === '/p' && !from.url.search;
	});
</script>

<ProfilesPage
	title={m.profiles_compile_title()}
	description={m.profiles_compile_description()}
	guide="/guides/concepts/file-types"
	back={fromViewProfile ? { label: m.profiles_view_title(), href: '/p' } : undefined}
>
	{#snippet children(doc)}
		<div class="mb-6 flex justify-center">
			<Button label={m.profiles_view_title()} icon={FaIconType.Magnify} onClick="/p" />
		</div>
		<ProfileList {doc}>
			{#snippet actions(playerCode)}
				<CompileButtons {playerCode} />
			{/snippet}
		</ProfileList>
	{/snippet}
</ProfilesPage>
