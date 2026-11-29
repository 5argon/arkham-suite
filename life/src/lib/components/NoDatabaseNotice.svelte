<!-- @component What a page shows when this browser holds no database: a line and the way to create one. -->
<script lang="ts">
	import { BorderedContainer, Button, HelpParagraph } from '@5argon/arkham-life-ui';

	import * as m from '$lib/paraglide/messages.js';

	let { message = m.database_none() }: { message?: string } = $props();
</script>

<BorderedContainer>
	<div class="flex flex-col items-center gap-3 p-8 text-center">
		<HelpParagraph>{message}</HelpParagraph>
		<Button highlighted label={m.database_new_create_button()} onClick="/new" />
	</div>
</BorderedContainer>
