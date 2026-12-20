<!--
@component
An achievement rule as an indented checklist: each group ("All of these", "Any one of these") with
its conditions under it. When a play was checked, each line is marked met, not met or not recorded,
and a condition shows what the play recorded for it. `text` renders a condition's wording (a site's
own markup); without it the wording shows as plain text.
-->
<script lang="ts" module>
	/** One line of the tree: a group of conditions, or one condition worded in `text`. */
	export interface RuleTreeNode {
		kind: 'all' | 'any' | 'count' | 'leaf';
		text?: string;
		min?: number;
		max?: number;
		result?: 'met' | 'unmet' | 'unknown';
		recorded?: string;
		children?: RuleTreeNode[];
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as m from '../paraglide/messages.js';
	import RuleTree from './RuleTree.svelte';

	let {
		node,
		text,
		negated = false
	}: {
		node: RuleTreeNode;
		text?: Snippet<[string]>;
		/** Under "None of these": a condition that doesn't hold is the good outcome. The mark still
		 *  says whether it holds; its colour says whether that helps. */
		negated?: boolean;
	} = $props();

	const childrenNegated = $derived(node.kind === 'count' && node.max === 0);

	function heading(n: RuleTreeNode): string {
		if (n.kind === 'all') return m.basic_rule_all();
		if (n.kind === 'any') return m.basic_rule_any();
		if (n.max === 0) return m.basic_rule_count_none();
		if (n.min !== undefined && n.max !== undefined)
			return m.basic_rule_count_between({ min: n.min, max: n.max });
		if (n.max !== undefined) return m.basic_rule_count_max({ max: n.max });
		return m.basic_rule_count_min({ min: n.min ?? 0 });
	}

	const markLabel = (r: NonNullable<RuleTreeNode['result']>) =>
		r === 'met'
			? m.basic_rule_met()
			: r === 'unmet'
				? m.basic_rule_unmet()
				: m.basic_rule_unknown();
</script>

{#snippet mark(n: RuleTreeNode)}
	{#if n.result}
		<span
			class="w-4 shrink-0 text-center font-bold {n.result === 'unknown'
				? 'text-primary-400'
				: (n.result === 'met') !== negated
					? 'text-green-700 dark:text-green-400'
					: 'text-red-700 dark:text-red-400'}"
			role="img"
			aria-label={markLabel(n.result)}
		>
			{n.result === 'met' ? '✓' : n.result === 'unmet' ? '✗' : '?'}
		</span>
	{:else if n.kind === 'leaf'}
		<span class="text-primary-400 w-4 shrink-0 text-center" aria-hidden="true">•</span>
	{/if}
{/snippet}

{#if node.kind === 'leaf'}
	<div class="flex gap-2">
		{@render mark(node)}
		<span class="min-w-0">
			{#if text}{@render text(node.text ?? '')}{:else}{node.text}{/if}
			{#if node.recorded}
				<span class="text-primary-400 whitespace-nowrap"
					>({m.basic_rule_recorded({ value: node.recorded })})</span
				>
			{/if}
		</span>
	</div>
{:else}
	<div>
		<div class="flex gap-2">
			{@render mark(node)}
			<span class="font-medium">{heading(node)}</span>
		</div>
		<ul class="border-primary-200 dark:border-primary-700 mt-1 ml-2 space-y-1 border-l pl-3">
			{#each node.children ?? [] as child, i (i)}
				<li><RuleTree node={child} {text} negated={childrenNegated} /></li>
			{/each}
		</ul>
	</div>
{/if}
