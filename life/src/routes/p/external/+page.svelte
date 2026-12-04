<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import ExternalProfiles from '$lib/components/profiles/ExternalProfiles.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';
</script>

<ProfilesPage
	title={m.framework_page_tab_external_profiles()}
	description={m.framework_page_external_description()}
>
	<ExternalProfiles />
</ProfilesPage>
