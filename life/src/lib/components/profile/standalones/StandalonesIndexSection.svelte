<!-- @component The Standalones home page: every played standalone scenario in the navigation band, then the page's widget rows. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { standalonesNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
</script>

<ProfilePane title={m.standalones_index_title()} needs="standalones" nav={standalonesNav}>
	{#snippet children(data)}
		<ProfileWidgets rows={data.settings.pageLayouts.standalonesHome} payload={data} soloSwitch />
	{/snippet}
</ProfilePane>
