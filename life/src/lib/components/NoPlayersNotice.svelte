<!-- @component What a page that lists players shows while the database has none: where to add them. -->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
</script>

<div class="flex flex-col items-center gap-3 py-8 text-center">
	<p class="text-primary-500 dark:text-primary-400 text-sm">{m.common_no_players()}</p>
	<Button
		label={m.common_go_to_players()}
		icon={FaIconType.RightSingle}
		highlighted
		onClick="/players"
	/>
</div>
