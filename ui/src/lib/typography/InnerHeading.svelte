<!--
@component
This will be in &lt;h2&gt;.
-->
<script module lang="ts">
	interface Props {
		title: string;
	}
</script>

<script lang="ts">
	const { title }: Props = $props();
</script>

<h2
	class="text-secondary-900 dark:text-secondary-100 my-4 px-(--page-text-inset) text-xl font-semibold"
>
	{title}
</h2>
