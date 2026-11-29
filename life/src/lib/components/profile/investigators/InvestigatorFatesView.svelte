<!-- @component The investigators a campaign's ending killed or drove insane, with how often. -->
<script lang="ts">
	import type { Fates } from '$lib/campaign/decks/investigator-views';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		InvestigatorPortrait,
		SectionLabel,
		StatNumbers,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { fates }: { fates: Fates } = $props();

	const ctx = getProfileContext();
</script>

{#snippet group(heading: string, list: Fates['killed'])}
	{#if list.length}
		<div>
			<SectionLabel variant="heading" align="center">{heading}</SectionLabel>
			<div class="flex flex-wrap justify-center gap-1.5">
				{#each list as c (c.code)}
					<InvestigatorPortrait
						code={c.code}
						href="{ctx.base}/investigators/{investigatorSlug(c.code)}"
						size="h-11 w-11"
						badge={c.count > 1 ? `×${c.count}` : null}
					/>
				{/each}
			</div>
		</div>
	{/if}
{/snippet}

<div class="space-y-4">
	<StatNumbers
		empty={m.investigators_fates_empty()}
		rows={[
			[
				{ value: fates.killedTotal, label: m.investigators_fates_killed() },
				{ value: fates.insaneTotal, label: m.investigators_fates_insane() }
			]
		]}
	/>
	{@render group(m.investigators_fates_killed(), fates.killed)}
	{@render group(m.investigators_fates_insane(), fates.insane)}
</div>
{#if fates.killed.length || fates.insane.length}
	<WidgetNote>{m.investigators_fates_note()}</WidgetNote>
{/if}
