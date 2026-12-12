<!--
@component
A pill that opens a guide page in a new tab, so the page it sits on stays where it is.
-->
<script lang="ts">
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';

	const { href, label }: { href: string; label: string } = $props();
</script>

<a
	{href}
	target="_blank"
	rel="noopener"
	class="border-primary-400 dark:border-primary-500 bg-primary-100 dark:bg-primary-800 text-primary-800 dark:text-primary-200 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm shadow-sm hover:brightness-105 active:brightness-100 dark:hover:brightness-110 dark:active:brightness-125"
>
	<FaIcon duotone icon={FaIconType.Manual} />
	<span>{label}</span>
	<span class="text-xs opacity-70"><FaIcon icon={FaIconType.ExternalLink} /></span>
</a>
