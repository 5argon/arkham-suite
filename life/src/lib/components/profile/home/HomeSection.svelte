<!-- @component A profile's home page: its sections in the navigation band (a group's members beside its name), then the page's widgets. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { homeNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
</script>

<ProfilePane title={m.home_page_title()} needs="either" nav={homeNav}>
	{#snippet children(data)}
		<ProfileWidgets rows={data.settings.pageLayouts.home} payload={data} soloSwitch />
	{/snippet}
</ProfilePane>
