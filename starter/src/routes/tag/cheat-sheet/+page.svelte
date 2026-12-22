<!--
@component
Every tag's name in its category and prefix, small enough to print on a few sheets of A4. On screen each
category has its own columns, so it reads straight down. Pointing at a name shows what it means, as
everywhere in the Tag Explorer, but only the names are printed.
-->
<script lang="ts">
	import { cardTagIcons, FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { resolve } from '$app/paths';
	import * as m from '$lib/paraglide/messages.js';
	import { categoryHref, hrefOf } from '$lib/tag-explorer';
	import { cheatSheet } from '$lib/tag-study';
	import PlaceHeading from '../PlaceHeading.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	/**
	 * Under a prefix, its own tags come first, then each longer start they share (`cost-action-`) with its
	 * tags under it. Names are whole, the start they share with their line dimmed.
	 */
	const sheet = cheatSheet();

	const href = (name: string) => resolve(hrefOf(name) as '/');
</script>

{#snippet names(tags: readonly string[], start: string, compound = false)}
	{#each tags as tag (tag)}
		<a class={['name', compound && 'compound']} data-tag={tag} href={href(tag)}
			>{#if start}<span class="shared">{start}</span>{/if}{tag.slice(start.length)}</a
		>
	{/each}
{/snippet}

{#snippet inner({ prefix, tags }: { prefix: string; tags: readonly string[] })}
	<div class="line under">
		<span class="label"><FaIcon icon={cardTagIcons.prefix} /> {prefix}</span>
	</div>
	<div class="line deeper">
		<span class="label icon-label"><FaIcon icon={cardTagIcons.base} /></span>
		{@render names(tags, prefix)}
	</div>
{/snippet}

<div class="cheat-sheet">
	<PlaceHeading
		icon={FaIconType.TagCheatSheet}
		kind={m.tag_explorer_title()}
		name={m.tag_explorer_cheat_sheet()}
	/>

	<div class="sheet-columns text-xs">
		{#each sheet as { id, compounds, prefixes, alone } (id)}
			<section class="mb-5">
				<h2
					class="category border-secondary-800/40 dark:border-secondary-400/30 text-secondary-900 dark:text-secondary-100 mb-1 border-b text-sm font-semibold break-after-avoid"
				>
					<a data-category={id} href={resolve(categoryHref(id) as '/')}>
						<FaIcon duotone icon={FaIconType.TagCategory} />
						{data.texts.categories[id].name}
					</a>
				</h2>
				<div class="category-body columns-1 gap-6 sm:columns-2 xl:columns-3">
					{#if compounds.length > 0}
						<div class="line">
							<span class="label icon-label"><FaIcon icon={cardTagIcons.compound} /></span>
							{@render names(compounds, '', true)}
						</div>
					{/if}
					{#each prefixes as { start, single, longer } (start)}
						<div>
							<!-- The prefix's name never ends a column: it goes with its first line. -->
							<div class="keep">
								<div class="line">
									<a class="label prefix" data-tag={start} href={href(start)}>
										<FaIcon icon={cardTagIcons.prefix} />
										{start}
									</a>
								</div>
								{#if single.length > 0}
									<div class="line under">
										<span class="label icon-label"><FaIcon icon={cardTagIcons.base} /></span>
										{@render names(single, start)}
									</div>
								{:else if longer.length > 0}
									{@render inner(longer[0])}
								{/if}
							</div>
							{#each single.length > 0 ? longer : longer.slice(1) as group (group.prefix)}
								<div class="keep">{@render inner(group)}</div>
							{/each}
						</div>
					{/each}
					{#if alone.length > 0}
						<div class="line">
							<span class="label icon-label"><FaIcon icon={cardTagIcons.base} /></span>
							{@render names(alone, '')}
						</div>
					{/if}
				</div>
			</section>
		{/each}
	</div>
</div>

<style>
	/* Names that wrap sit indented under the label that starts their line. A line stays in one column. */
	.line {
		break-inside: avoid;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.5em;
		padding-left: 1.5em;
		line-height: 1.35;
	}

	/* A name and its first line, kept in one column. */
	.keep {
		break-inside: avoid;
	}

	/* A prefix's tags and longer prefixes, a little further in than its name. */
	.under {
		padding-left: 3.75em;
	}

	/* A longer prefix's tags, a step further in again. */
	.deeper {
		padding-left: 6em;
	}

	/* With the gap, as wide as the indent, so the first name starts where the wrapped ones do. */
	.icon-label {
		flex: none;
		width: 1em;
	}

	.label {
		margin-left: -1.5em;
		font-weight: 600;
		color: var(--color-secondary-800);
	}

	:global(.dark) .label {
		color: var(--color-secondary-300);
	}

	.name {
		white-space: nowrap;
		color: var(--color-primary-900);
	}

	:global(.dark) .name {
		color: var(--color-primary-100);
	}

	.compound {
		color: var(--color-secondary-700);
	}

	:global(.dark) .compound {
		color: var(--color-secondary-300);
	}

	/* The start a name shares with the label of its line, for reading the whole name. */
	.shared {
		color: var(--color-primary-400);
	}

	:global(.dark) .shared {
		color: var(--color-primary-500);
	}

	.name:hover,
	.prefix:hover,
	.category a:hover {
		text-decoration: underline;
	}

	@media print {
		@page {
			size: A4;
			margin: 7mm;
		}

		:global(body *) {
			visibility: hidden;
		}

		.cheat-sheet,
		.cheat-sheet :global(*) {
			visibility: visible;
			color: #000 !important;
		}

		.cheat-sheet {
			position: absolute;
			inset: 0 0 auto 0;
		}

		.cheat-sheet .shared {
			color: #888 !important;
		}

		.cheat-sheet .compound {
			color: var(--color-secondary-700) !important;
		}

		/* On paper the categories flow on in three columns, with no room lost at the end of each. */
		.sheet-columns {
			column-count: 3;
			column-gap: 4mm;
			font-size: 6pt;
		}

		.category-body {
			columns: auto;
		}

		section {
			margin-bottom: 0.75rem;
		}

		.category {
			font-size: 8pt;
		}
	}
</style>
