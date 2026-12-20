<!--
@component
An MLA run's players and decks against its season's rules: a warning for each thing it breaks (it
doesn't count as an MLA run on the profile until they are fixed, only as a standalone play), or how many players it counts as once it follows
them.
-->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import { mlaRunIssues, type MlaRunIssue } from '$lib/campaign/mla/mla-rules';
	import type { StandaloneRecord } from '$lib/database/document';

	let { record }: { record: StandaloneRecord } = $props();

	const issues = $derived(mlaRunIssues(record));
	const name = (code: string) => cardByCode(code)?.name ?? code;
	const names = (codes: string[]) => codes.map(name).join(', ');

	function text(issue: MlaRunIssue): string {
		switch (issue.kind) {
			case 'players':
				return m.archive_mla_check_players({ count: issue.count });
			case 'decks':
				return m.archive_mla_check_decks({ count: issue.count });
			case 'owners':
				return m.archive_mla_check_owners();
			case 'investigator':
				return m.archive_mla_check_investigator({ name: name(issue.investigator) });
			case 'parallel':
				return m.archive_mla_check_parallel({ name: name(issue.investigator) });
			case 'pool':
				return m.archive_mla_check_pool({
					name: name(issue.investigator),
					cards: names(issue.cards)
				});
			case 'weakness':
				return m.archive_mla_check_weakness({
					name: name(issue.investigator),
					cards: names(issue.cards)
				});
			case 'missingWeakness':
				return m.archive_mla_check_missing_weakness({
					name: name(issue.investigator),
					card: name(issue.card)
				});
		}
	}
</script>

{#if issues.length}
	<div class="mb-4 max-w-xl rounded border border-amber-400 bg-amber-50 p-3 dark:bg-amber-950/40">
		<p class="text-sm font-semibold text-amber-800 dark:text-amber-300">
			{m.archive_mla_checks_title()}
		</p>
		<p class="mt-1 text-sm text-amber-900 dark:text-amber-100">
			{m.archive_mla_checks_not_counted()}
		</p>
		<ul class="mt-1 list-disc space-y-1 pl-5 text-sm text-amber-900 dark:text-amber-100">
			{#each issues as issue, i (i)}
				<li>{text(issue)}</li>
			{/each}
		</ul>
	</div>
{:else}
	<p class="text-primary-600 dark:text-primary-300 mb-4 text-sm">
		{record.multiHanded ? m.archive_mla_played_solo() : m.archive_mla_played_two()}
	</p>
{/if}
