<!--
@component
Where a page is: the levels above it from the top, each a link, then the page itself.
-->
<script lang="ts" module>
	export interface Crumb {
		name: string;
		href: string;
		/**
		 * What kind of level it is, when the name alone doesn't say, like "Category".
		 */
		kind?: string;
	}
</script>

<script lang="ts">
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import * as m from '../paraglide/messages.js';

	interface Prop {
		trail: readonly Crumb[];
		current: Pick<Crumb, 'name' | 'kind'>;
	}
	const { trail, current }: Prop = $props();
</script>

{#snippet named(kind: string | undefined, name: string)}
	{#if kind}<span class="text-primary-700 dark:text-primary-300 mr-1 font-normal">{kind}:</span
		>{/if}{name}
{/snippet}

<nav aria-label={m.navigation_breadcrumb()}>
	<ol class="text-primary-900 dark:text-primary-100 text-sm leading-relaxed">
		{#each trail as { name, href, kind } (href)}
			<li class="inline">
				<a
					class="text-secondary-700 dark:text-secondary-300 hover:underline"
					{href}
					data-sveltekit-noscroll
				>
					{@render named(kind, name)}
				</a>
				<span class="text-primary-500 dark:text-primary-400 mx-1 text-xs">
					<FaIcon icon={FaIconType.RightSingle} />
				</span>
			</li>
		{/each}
		<li aria-current="page" class="inline font-semibold wrap-anywhere">
			{@render named(current.kind, current.name)}
		</li>
	</ol>
</nav>
