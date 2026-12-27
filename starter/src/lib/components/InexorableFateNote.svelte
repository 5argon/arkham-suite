<!--
@component
Says the page's project is also on Inexorable Fate, which generates a copy of it to order prints from MPC (Make
Playing Cards).
-->
<script lang="ts">
	import { TextParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
</script>

<TextParagraph>
	<b>{m.common_new()}</b>
	{m.common_mpc_before_link()}
	<a href="https://mpc.north101.co.uk/projects/" target="_blank">Inexorable Fate</a>
	{m.common_mpc_between_links()}
	<a href="https://www.makeplayingcards.com/" target="_blank">MPC (Make Playing Cards)</a>
	{m.common_mpc_after_link()}
</TextParagraph>
