<!-- @component One bar split into shares, with a legend naming each share and its figure. -->
<script lang="ts" module>
	export interface ShareSegment {
		id: string;
		label: string;
		value: number;
		/** A card class whose colour fills the share. */
		tone?: string | null;
		/** A fill class for a share that is not a card class. */
		fill?: string;
		href?: string;
	}
</script>

<script lang="ts">
	import { classTone } from './class-tone';

	let { segments }: { segments: ShareSegment[] } = $props();

	const shown = $derived(segments.filter((s) => s.value > 0));
	const total = $derived(shown.reduce((n, s) => n + s.value, 0));
	const fill = (s: ShareSegment) => s.fill ?? classTone(s.tone).fill;
	const percent = (s: ShareSegment) => Math.round((s.value / total) * 100);
</script>

{#if total}
	<div>
		<div class="flex h-3 gap-px overflow-hidden rounded">
			{#each shown as s (s.id)}
				<div class={fill(s)} style="width: {(s.value / total) * 100}%"></div>
			{/each}
		</div>
		<ul class="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
			{#each shown as s (s.id)}
				<li class="flex items-center gap-1.5">
					<span class="{fill(s)} h-2.5 w-2.5 shrink-0 rounded-sm"></span>
					{#if s.href}
						<a href={s.href} class="text-black hover:underline dark:text-white">{s.label}</a>
					{:else}
						<span class="text-black dark:text-white">{s.label}</span>
					{/if}
					<span class="text-primary-500 tabular-nums">{s.value} · {percent(s)}%</span>
				</li>
			{/each}
		</ul>
	</div>
{/if}
