<!-- @component The Investigators page: its class pages in the navigation band, then the page's widgets. -->
<script lang="ts">
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { investigatorsNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
</script>

<ProfilePane
	title={m.investigators_index_title()}
	needs="playerCards"
	nav={(_, base) => investigatorsNav(base)}
>
	{#snippet children(data)}
		<ProfileWidgets rows={data.settings.panes.investigatorsHome} payload={data} />
	{/snippet}
</ProfilePane>
