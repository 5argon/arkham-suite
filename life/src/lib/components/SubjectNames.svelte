<!-- @component Several players and play groups by name on a line, e.g. the members of a play group. -->
<script lang="ts">
	import type { ProfileSubject } from '$lib/profile/profile-types';
	import SubjectName from './SubjectName.svelte';

	let { subjects }: { subjects: Pick<ProfileSubject, 'kind' | 'name' | 'iconCardCode'>[] } =
		$props();
</script>

<span class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
	{#each subjects as subject, i (i)}
		<SubjectName {subject} size="xs" />
	{/each}
</span>
