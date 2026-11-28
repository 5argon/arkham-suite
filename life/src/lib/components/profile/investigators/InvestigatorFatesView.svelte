<!-- @component The investigators a campaign's ending killed or drove insane, with how often. -->
<script lang="ts">
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		InvestigatorPortrait,
		SectionLabel,
		StatNumbers,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { careers }: { careers: InvestigatorCareer[] } = $props();

	const ctx = getProfileContext();
	const killed = $derived(careers.filter((c) => c.killed > 0).sort((a, b) => b.killed - a.killed));
	const insane = $derived(careers.filter((c) => c.insane > 0).sort((a, b) => b.insane - a.insane));
	const sum = (list: InvestigatorCareer[], pick: (c: InvestigatorCareer) => number) =>
		list.reduce((n, c) => n + pick(c), 0);
</script>

{#snippet group(
	heading: string,
	list: InvestigatorCareer[],
	count: (c: InvestigatorCareer) => number
)}
	{#if list.length}
		<div>
			<SectionLabel variant="heading" align="center">{heading}</SectionLabel>
			<div class="flex flex-wrap justify-center gap-1.5">
				{#each list as c (c.code)}
					<InvestigatorPortrait
						code={c.code}
						href="{ctx.base}/investigators/{investigatorSlug(c.code)}"
						size="h-11 w-11"
						badge={count(c) > 1 ? `×${count(c)}` : null}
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
				{ value: sum(killed, (c) => c.killed), label: m.investigators_fates_killed() },
				{ value: sum(insane, (c) => c.insane), label: m.investigators_fates_insane() }
			]
		]}
	/>
	{@render group(m.investigators_fates_killed(), killed, (c) => c.killed)}
	{@render group(m.investigators_fates_insane(), insane, (c) => c.insane)}
</div>
{#if killed.length || insane.length}
	<WidgetNote>{m.investigators_fates_note()}</WidgetNote>
{/if}
