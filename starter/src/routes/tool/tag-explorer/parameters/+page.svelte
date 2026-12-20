<script lang="ts">
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { parameterMeanings } from '$lib/tag-study';
	import ParameterValueChip from '../ParameterValueChip.svelte';
	import PlaceHeading from '../PlaceHeading.svelte';
	import TagChip from '../TagChip.svelte';
	import TagText from '../TagText.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const parameters = $derived(parameterMeanings(data.texts.parameter));
</script>

<PlaceHeading name={m.tool_tag_explorer_parameters()} />
<div class="mb-6"><TagText markdown={data.texts.parameters.about} /></div>

{#each parameters as { name, meanings } (name)}
	<section class="mb-6" id={name}>
		<SectionSeparator title={name} />
		{#each meanings as { text, values, names } (text)}
			<div class="border-primary-200 dark:border-primary-800 border-b py-2 last:border-b-0">
				<TagText markdown={text} />
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					{#each values as value (value)}<ParameterValueChip {value} />{/each}
				</div>
				<div class="mt-2 flex flex-wrap items-center gap-1.5">
					{#each names as tag (tag)}<TagChip name={tag} />{/each}
				</div>
			</div>
		{/each}
	</section>
{/each}
