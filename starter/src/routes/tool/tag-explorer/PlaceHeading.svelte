<!--
@component
What a page of the Tag Explorer is about, under the trail, with the icon and name of its kind.
-->
<script lang="ts">
	import { FaIcon, type FaIconType } from '@5argon/arkham-life-ui';

	interface Prop {
		name: string;
		kind?: string;
		icon?: FaIconType;
	}
	const { name, kind, icon }: Prop = $props();
</script>

<h2
	class="text-secondary-900 dark:text-secondary-100 mb-3 flex flex-wrap items-baseline gap-x-2 text-xl font-semibold"
>
	{#if icon !== undefined}<FaIcon duotone {icon} />{/if}
	<span class="wrap-anywhere">{name}</span>
	{#if kind}
		<span class="text-primary-700 dark:text-primary-300 text-sm font-normal">{kind}</span>
	{/if}
</h2>
