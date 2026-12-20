<!-- @component One titled block of a settings-like page, in a bordered container. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BorderedContainer } from '@5argon/arkham-life-ui';

	interface Props {
		title: string;
		/** A destructive block: the title is red. */
		danger?: boolean;
		children: Snippet;
	}
	let { title, danger = false, children }: Props = $props();
</script>

<BorderedContainer>
	<div class="max-w-lg p-6">
		<h2
			class="mb-2 text-lg font-semibold {danger
				? 'text-red-700 dark:text-red-400'
				: 'text-primary-900 dark:text-primary-100'}"
		>
			{title}
		</h2>
		{@render children()}
	</div>
</BorderedContainer>
