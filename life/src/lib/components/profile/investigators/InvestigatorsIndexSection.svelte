<!-- @component The Investigators page: its class pages in the navigation band, then the page's widgets. -->
<script lang="ts">
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import InvestigatorsPane from './InvestigatorsPane.svelte';
</script>

<InvestigatorsPane title={m.investigators_index_title()}>
	{#snippet children(data)}
		<ProfileWidgets rows={data.settings.pageLayouts.investigatorsHome} payload={data} soloSwitch />
	{/snippet}
</InvestigatorsPane>
