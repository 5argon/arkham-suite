<!-- @component Marks a participant who is not in this database's roster. -->
<script lang="ts">
	import { Chip } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
</script>

<Chip class="bg-primary-200 dark:bg-primary-700 text-primary-700 dark:text-primary-200">
	{m.archive_guest()}
</Chip>
