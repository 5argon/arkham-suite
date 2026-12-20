<!--
@component
The guide's pages as a tree of links. The open page lists its headings under it, each a link to its
anchor. A page under another page is a level down already, so it lists only its main headings.
-->
<script lang="ts">
	import { guideParentPath, type GuidePage } from '$lib/docs/guide-tree';
	import * as m from '$lib/paraglide/messages.js';

	let {
		pages,
		current,
		onNavigate
	}: {
		pages: GuidePage[];
		/** Path of the open page, '' on the guide's front page. */
		current: string;
		/** After a link is followed (closes the phone menu). */
		onNavigate?: () => void;
	} = $props();

	const listedHeadings = (p: GuidePage) =>
		guideParentPath(p.path) === null ? p.headings : p.headings.filter((h) => h.depth === 2);
</script>

{#snippet list(items: GuidePage[])}
	<ul class="space-y-0.5">
		{#each items as p (p.path)}
			{@const open = p.path === current}
			{@const headings = open ? listedHeadings(p) : []}
			<li>
				<a
					href={p.href}
					onclick={onNavigate}
					aria-current={open ? 'page' : undefined}
					class="block rounded px-2 py-1 {open
						? 'bg-secondary-200/60 dark:bg-secondary-800/40 text-secondary-900 dark:text-secondary-100 font-semibold'
						: 'text-primary-800 dark:text-primary-200 hover:bg-primary-200/60 dark:hover:bg-primary-800/40'}"
				>
					{p.title}
				</a>
				{#if headings.length}
					<ul class="border-secondary-400/50 dark:border-secondary-600/50 my-1 ml-3 border-l">
						{#each headings as h (h.id)}
							<li>
								<a
									href="{p.href}#{h.id}"
									onclick={onNavigate}
									class="text-primary-700 dark:text-primary-300 hover:text-secondary-800 dark:hover:text-secondary-200 block py-0.5 text-sm {h.depth >
									2
										? 'pl-6'
										: 'pl-3'}"
								>
									{h.text}
								</a>
							</li>
						{/each}
					</ul>
				{/if}
				{#if p.children.length}
					<div class="ml-3">
						{@render list(p.children)}
					</div>
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<nav aria-label={m.guides_title()}>
	{@render list(pages)}
</nav>
