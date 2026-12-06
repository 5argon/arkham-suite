<script lang="ts">
	import { BackButton, MarginFull } from '@5argon/arkham-life-ui';
	import { page } from '$app/state';
	import GuideTree from '$lib/components/guides/GuideTree.svelte';
	import { guideTree } from '$lib/docs/guide-tree';
	import * as m from '$lib/paraglide/messages.js';

	let { children } = $props();

	const pages = guideTree();
	const current = $derived(page.params.path ?? '');
	let menuOpen = $state(false);
</script>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<div class="flex flex-col gap-6 md:flex-row md:items-start">
		<aside
			class="hidden w-56 shrink-0 overflow-y-auto md:sticky md:top-[calc(var(--header-height)+1rem)] md:block md:max-h-[calc(100dvh-var(--header-height)-2rem)]"
		>
			<a
				href="/guides"
				class="text-secondary-900 dark:text-secondary-100 mb-2 block px-2 text-lg font-bold"
				>{m.guides_title()}</a
			>
			<GuideTree {pages} {current} />
		</aside>

		<div class="max-w-2xl min-w-0 flex-1">
			<!-- On a phone the tree folds above the page. The front page already lists every page. -->
			{#if current}
				<details
					bind:open={menuOpen}
					class="border-primary-300 dark:border-primary-700 mb-4 rounded border md:hidden"
				>
					<summary class="text-secondary-900 dark:text-secondary-100 cursor-pointer px-3 py-2"
						>{m.guides_contents()}</summary
					>
					<div class="px-1 pb-2">
						<a
							href="/guides"
							onclick={() => (menuOpen = false)}
							class="text-primary-800 dark:text-primary-200 block px-2 py-1">{m.guides_title()}</a
						>
						<GuideTree {pages} {current} onNavigate={() => (menuOpen = false)} />
					</div>
				</details>
			{/if}
			{@render children()}
		</div>
	</div>
</MarginFull>
