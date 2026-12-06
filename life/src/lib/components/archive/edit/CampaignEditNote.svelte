<!--
@component
Points the Logs and Extra tabs at the campaign's section of the Campaign Quirks guide (what its log
can't settle, and what the Extra tab adds), opened in a new tab. A Return-to box shares its
original's section. Renders nothing for a campaign without one.
-->
<script lang="ts">
	import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
	import type { GuideHeading } from '$lib/docs/guide-tree';
	import { slugify } from '$lib/docs/remark-doc-headings.js';
	import * as m from '$lib/paraglide/messages.js';

	let { log }: { log: CampaignLog } = $props();

	// Only this page's headings, not the whole guide.
	const quirks = Object.values(
		import.meta.glob('/src/lib/docs/guide/campaign-quirks/en.md', {
			eager: true,
			import: 'metadata'
		})
	)[0] as { headings?: GuideHeading[] } | undefined;
	const sectionIds = new Set((quirks?.headings ?? []).map((h) => h.id));

	const id = $derived(slugify(getCampaignLog(baseFamilyOf(log))?.db.name ?? log.db.name));
</script>

{#if sectionIds.has(id)}
	<div
		class="border-secondary-300 dark:border-secondary-700 bg-secondary-500/5 text-primary-700 dark:text-primary-300 mb-4 flex items-start gap-2.5 rounded-lg border p-3 text-sm"
	>
		<span class="text-secondary-600 dark:text-secondary-400 mt-px shrink-0 leading-none">
			<FaIcon icon={FaIconType.NoticeInfo} />
		</span>
		<p>
			{m.archive_note_quirks()}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a guide section, opened in a new tab -->
			<a
				href="/guides/campaign-quirks#{id}"
				target="_blank"
				rel="noopener"
				class="text-secondary-700 dark:text-secondary-300 font-semibold whitespace-nowrap underline"
				>{m.archive_note_quirks_link()}</a
			>
		</p>
	</div>
{/if}
