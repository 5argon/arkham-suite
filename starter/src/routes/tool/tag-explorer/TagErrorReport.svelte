<!--
@component
"Report errors" panel for a tag / compound audit: pick cards, give a reason, and copy a
Markdown report. The report ALWAYS lists every member card, so you can review the whole
membership at a glance; flip the invert toggle to mark the few CORRECT ones and report the
rest as wrong.
-->
<script lang="ts">
	import { CardFormMultiple } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import MarkdownReportPanel from './MarkdownReportPanel.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let {
		tagType,
		tagDisplayName,
		allCards,
		members,
		kind = 'base'
	}: {
		tagType: string;
		tagDisplayName: string;
		allCards: Card[];
		/** Every card with this base or compound tag, always printed in the report. */
		members: readonly { code: string; name: string }[];
		kind?: 'base' | 'compound';
	} = $props();

	const cardMap = $derived(new Map(allCards.map((c) => [c.code, c])));
	const memberCodes = $derived(new Set(members.map((c) => c.code)));

	let picked = $state<string[]>([]);
	let invert = $state(false);

	const nameOf = (code: string) => cardMap.get(code)?.name ?? code;

	function buildMarkdown(reason: string): string {
		// Default: picked cards are the wrong ones. Inverted: picked are the CORRECT
		// exceptions, so every OTHER member is reported wrong.
		const wrong = invert
			? members.map((c) => c.code).filter((code) => !picked.includes(code))
			: picked;
		const audit =
			kind === 'base'
				? m.tool_tag_explorer_report_tag_audit({ name: tagDisplayName })
				: m.tool_tag_explorer_report_compound_audit({ name: tagDisplayName });
		const wrongHeading = invert
			? m.tool_tag_explorer_report_wrong_cards_inverted()
			: m.tool_tag_explorer_report_wrong_cards();
		const lines = [`### ${audit} (\`${tagType}\`)`, '', `**${wrongHeading}**`];
		if (wrong.length === 0) lines.push(`- ${m.tool_tag_explorer_report_none_selected()}`);
		for (const code of wrong) lines.push(`- ${nameOf(code)} (${code})`);
		lines.push(
			'',
			`**${m.tool_tag_explorer_report_reason()}**`,
			reason || m.tool_tag_explorer_report_none_given()
		);
		const allMembers =
			kind === 'base'
				? m.tool_tag_explorer_report_all_tag_cards({ count: members.length })
				: m.tool_tag_explorer_report_all_compound_cards({ count: members.length });
		lines.push('', `**${allMembers}**`);
		for (const c of members) lines.push(`- ${c.name} (${c.code})`);
		return lines.join('\n');
	}
</script>

<MarkdownReportPanel
	title={m.tool_tag_explorer_report_errors()}
	class="mt-10"
	reasonLabel={m.tool_tag_explorer_reason()}
	placeholder={m.tool_tag_explorer_reason_placeholder()}
	{buildMarkdown}
>
	{#snippet intro()}
		{m.tool_tag_explorer_error_intro_before_name()}
		<strong>{tagDisplayName}</strong>{m.tool_tag_explorer_error_intro_after_name({
			count: members.length
		})}
	{/snippet}
	{#snippet children(touch)}
		<label class="mb-3 flex items-center gap-2 text-sm">
			<input type="checkbox" bind:checked={invert} onchange={touch} />
			<span class="text-primary-700 dark:text-primary-200">
				{m.tool_tag_explorer_invert_before_correct()}
				<strong>{m.tool_tag_explorer_invert_correct()}</strong>
				{m.tool_tag_explorer_invert_after_correct()}
			</span>
		</label>

		<CardFormMultiple
			cards={allCards}
			filter={(card: Card) => memberCodes.has(card.code)}
			label={invert
				? m.tool_tag_explorer_correct_cards()
				: m.tool_tag_explorer_wrongly_tagged_cards()}
			selectedCodes={picked}
			onSelectionChange={(codes: string[]) => {
				picked = codes;
				touch();
			}}
		/>
	{/snippet}
</MarkdownReportPanel>
