<script lang="ts">
	import { BorderedContainer, PageLead } from '@5argon/arkham-life-ui';
	import { guideParentPath, guidePages } from '$lib/docs/guide-tree';
	import { playerCardsOnly } from '$lib/features';
	import * as m from '$lib/paraglide/messages.js';

	const pages = guidePages();
</script>

<svelte:head>
	<title>{m.guides_page_title()}</title>
</svelte:head>

<PageLead title={m.guides_title()} description={m.guides_description()} />

{#if playerCardsOnly}
	<div class="mt-6">
		<BorderedContainer>
			<p class="text-primary-800 dark:text-primary-200 text-sm">{m.guides_campaigns_not_open()}</p>
		</BorderedContainer>
	</div>
{/if}

<!-- Each page's id is its path, so /guides#<path> lands on it. -->
<div class="doc-body mt-6">
	{#each pages as p (p.path)}
		<section id={p.path} class={guideParentPath(p.path) ? 'ml-4' : ''}>
			<h2><a href={p.href}>{p.title}</a></h2>
			{#if p.headings.length}
				<ul>
					{#each p.headings.filter((h) => h.depth === 2) as h (h.id)}
						<li><a href="{p.href}#{h.id}">{h.text}</a></li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</div>
