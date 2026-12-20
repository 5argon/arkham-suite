<!--
@component
A "Campaign Quirks" pill that opens the campaign's section of the Campaign Quirks guide in a new tab.
A Return-to box shares its original's section. Renders nothing for a campaign without one.
-->
<script lang="ts" module>
	import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
	import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
	import type { GuideHeading } from '$lib/docs/guide-tree';
	import { slugify } from '$lib/docs/remark-doc-headings.js';

	// Only this page's headings, not the whole guide.
	const quirks = Object.values(
		import.meta.glob('/src/lib/docs/guide/campaign-quirks/en.md', {
			eager: true,
			import: 'metadata'
		})
	)[0] as { headings?: GuideHeading[] } | undefined;
	const sectionIds = new Set((quirks?.headings ?? []).map((h) => h.id));

	/** The campaign's Campaign Quirks section, or null when the guide has none. */
	export function quirksSection(log: CampaignLog): string | null {
		const id = slugify(getCampaignLog(baseFamilyOf(log))?.db.name ?? log.db.name);
		return sectionIds.has(id) ? id : null;
	}
</script>

<script lang="ts">
	import { GuideLink } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	let { log }: { log: CampaignLog } = $props();

	const id = $derived(quirksSection(log));
</script>

{#if id}
	<GuideLink href="/guides/campaign-quirks#{id}" label={m.archive_campaign_quirks()} />
{/if}
