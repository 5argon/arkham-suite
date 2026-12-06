<script lang="ts">
	import { BackButton, MarginFull } from '@5argon/arkham-life-ui';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import GuideTree from '$lib/components/guides/GuideTree.svelte';
	import { guideTree } from '$lib/docs/guide-tree';
	import * as m from '$lib/paraglide/messages.js';

	let { children } = $props();

	const pages = guideTree();
	const current = $derived(page.params.path ?? '');
	let menuOpen = $state(false);
</script>

<!-- The same frame around the contents and the page, so the two read as two parts of one guide. -->
{#snippet frame(content: Snippet, klass: string)}
	<div
		class="border-primary-300 dark:border-primary-700 rounded-lg border bg-white/60 shadow-sm dark:bg-black/30 {klass}"
	>
		{@render content()}
	</div>
{/snippet}

{#snippet contentsTitle()}
	<a
		href="/guides"
		class="text-secondary-900 dark:text-secondary-100 hover:text-secondary-700 dark:hover:text-secondary-300 border-primary-300 dark:border-primary-700 block border-b px-4 py-3 text-lg font-bold"
		>{m.guides_title()}</a
	>
{/snippet}

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<div class="flex flex-col gap-6 md:flex-row md:items-start">
		<aside class="hidden w-64 shrink-0 md:sticky md:top-[calc(var(--header-height)+1rem)] md:block">
			{#snippet side()}
				{@render contentsTitle()}
				<!-- Only the list scrolls, under the title. -->
				<div class="overflow-y-auto p-2 md:max-h-[calc(100dvh-var(--header-height)-6rem)]">
					<GuideTree {pages} {current} />
				</div>
			{/snippet}
			{@render frame(side, 'overflow-hidden')}
		</aside>

		<div class="max-w-3xl min-w-0 flex-1">
			<!-- On a phone the tree folds above the page. The front page already lists every page. -->
			{#if current}
				<details
					bind:open={menuOpen}
					class="border-primary-300 dark:border-primary-700 mb-4 rounded-lg border bg-white/60 shadow-sm md:hidden dark:bg-black/30"
				>
					<summary
						class="text-secondary-900 dark:text-secondary-100 cursor-pointer px-4 py-3 font-semibold"
						>{m.guides_contents()}</summary
					>
					<div class="border-primary-300 dark:border-primary-700 border-t px-1 py-2">
						<a
							href="/guides"
							onclick={() => (menuOpen = false)}
							class="text-primary-800 dark:text-primary-200 block px-2 py-1">{m.guides_title()}</a
						>
						<GuideTree {pages} {current} onNavigate={() => (menuOpen = false)} />
					</div>
				</details>
			{/if}
			{@render frame(children, 'px-4 py-5 sm:px-8 sm:py-7')}
		</div>
	</div>
</MarginFull>
