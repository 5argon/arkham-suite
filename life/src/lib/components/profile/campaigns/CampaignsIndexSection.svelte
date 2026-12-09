<!-- @component The Campaigns home page: every played campaign in the navigation band, then the page's widget rows. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { campaignsNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
</script>

<ProfilePane title={m.campaigns_index_page_title()} needs="campaigns" nav={campaignsNav}>
	{#snippet children(data)}
		<ProfileWidgets rows={data.settings.pageLayouts.campaignsHome} payload={data} soloSwitch />
	{/snippet}
</ProfilePane>
