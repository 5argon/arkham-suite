<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import CustomizePane from '$lib/components/profile/_framework/CustomizePane.svelte';
</script>

<CustomizePane
	pane="cardDetail"
	title={m.framework_customize_subpage({
		section: m.framework_page_crumb_player_cards(),
		page: m.cards_detail_customize_name()
	})}
/>
