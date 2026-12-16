<!--
@component
Rule text as the string package writes it, a paragraph per line: Arkham markup, with the icon before a
card number (`[campaign:dwl]` or `[set:fate_of_the_vale]`) drawn as that campaign's or encounter
set's icon.
-->
<script lang="ts">
	import {
		campaignToProductMap,
		type Campaign,
		type EncounterSet,
		type Product,
	} from '@5argon/arkham-kohaku'
	import { EncounterSetIcon, ProductIcon } from '@5argon/arkham-icon'
	import { parseArkhamMarkup } from '../typography/arkham-markup.js'

	let { text }: { text: string } = $props()

	type Segment =
		| { kind: 'html'; html: string }
		| { kind: 'product'; product: Product }
		| { kind: 'set'; encounterSet: EncounterSet }

	const ICON = /\[(campaign|set):([a-z0-9_]+)\]/g

	function segments(paragraph: string): Segment[] {
		const out: Segment[] = []
		let last = 0
		for (const match of paragraph.matchAll(ICON)) {
			const at = match.index ?? 0
			if (at > last) out.push({ kind: 'html', html: parseArkhamMarkup(paragraph.slice(last, at)) })
			if (match[1] === 'set') {
				out.push({ kind: 'set', encounterSet: match[2] as EncounterSet })
			} else {
				const product = campaignToProductMap[match[2] as Campaign]
				if (product != null) out.push({ kind: 'product', product })
			}
			last = at + match[0].length
		}
		if (last < paragraph.length) out.push({ kind: 'html', html: parseArkhamMarkup(paragraph.slice(last)) })
		return out
	}

	const paragraphs = $derived(text.split('\n').map(segments))
</script>

<div class="space-y-1">
	{#each paragraphs as paragraph, i (i)}
		<p>
			{#each paragraph as segment, j (j)}
				{#if segment.kind === 'html'}
					<!-- Bundled text from the string package, not user input. -->
					{@html segment.html}
				{:else if segment.kind === 'product'}
					<span class="inline-flex align-[-0.125em]"><ProductIcon product={segment.product} /></span>
				{:else}
					<span class="inline-flex align-[-0.125em]"
						><EncounterSetIcon encounterSet={segment.encounterSet} /></span
					>
				{/if}
			{/each}
		</p>
	{/each}
</div>
