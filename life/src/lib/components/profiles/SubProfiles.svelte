<!-- @component A profile's sub-profiles by name, after a label. -->
<script lang="ts">
	import SubjectNames from '$lib/components/SubjectNames.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { ProfileSubject } from '$lib/profile/profile-types';

	let { subjects }: { subjects: ProfileSubject[] } = $props();
</script>

<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
	<span class="text-primary-500 dark:text-primary-400 text-xs">{m.players_sub_profiles()}</span>
	<SubjectNames {subjects} />
</div>
