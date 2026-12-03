<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import CompileButtons from '$lib/components/profiles/CompileButtons.svelte';
	import CompiledNote from '$lib/components/profiles/CompiledNote.svelte';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';
</script>

<ProfilesPage
	title={m.framework_page_compile_title()}
	description={m.framework_page_compile_description()}
>
	{#snippet children(doc)}
		<ProfileList {doc}>
			{#snippet actions(uid)}
				<CompileButtons {uid} />
			{/snippet}
		</ProfileList>
		<CompiledNote />
	{/snippet}
</ProfilesPage>
