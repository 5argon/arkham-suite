<!--
@component
Card-scoped "Report a tagging error" panel for the single-card audit page: describe what's
wrong with this card's tags and copy a Markdown report (card + its current tags + reason).
-->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import MarkdownReportPanel from './MarkdownReportPanel.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let {
		card,
		tagLines,
		compoundLines = []
	}: { card: Card; tagLines: string[]; compoundLines?: string[] } = $props();

	function buildMarkdown(reason: string): string {
		const lines = [
			`### ${m.tool_tag_explorer_report_card_audit({ name: card.name })} (\`${card.code}\`)`,
			'',
			`**${m.tool_tag_explorer_report_current_tags()}**`
		];
		if (tagLines.length === 0) lines.push(`- ${m.tool_tag_explorer_report_none()}`);
		for (const t of tagLines) lines.push(`- ${t}`);
		lines.push('', `**${m.tool_tag_explorer_report_compound_tags()}**`);
		if (compoundLines.length === 0) lines.push(`- ${m.tool_tag_explorer_report_none()}`);
		for (const c of compoundLines) lines.push(`- ${c}`);
		lines.push(
			'',
			`**${m.tool_tag_explorer_report_whats_wrong()}**`,
			reason || m.tool_tag_explorer_report_none_given()
		);
		return lines.join('\n');
	}
</script>

<MarkdownReportPanel
	title={m.tool_tag_explorer_report_tagging_error()}
	inner
	placeholder={m.tool_tag_explorer_card_report_placeholder()}
	{buildMarkdown}
>
	{#snippet intro()}
		{m.tool_tag_explorer_card_report_intro_before_name()}
		<strong>{card.name}</strong>{m.tool_tag_explorer_card_report_intro_after_name()}
	{/snippet}
</MarkdownReportPanel>
