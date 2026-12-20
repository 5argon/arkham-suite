<script lang="ts">
	import {
		MarginFull,
		MarginText,
		PageLead,
		SectionSeparator,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { Campaign } from '@5argon/arkham-kohaku';
	import { u as stringUtils } from '@5argon/arkham-string';

	const campaign = stringUtils.campaignName(Campaign.EdgeOfTheEarth);
</script>

<OpenGraph
	description={m.eote_description({ campaign })}
	image="image/resource/eote.webp"
	title={m.eote_title()}
	url="/eote"
/>

<MarginFull>
	<PageLead title={m.eote_title()} />
</MarginFull>

<MarginText>
	<TextParagraph>
		{m.eote_intro_prologue({ campaign })}
	</TextParagraph>

	<TextParagraph>
		{m.eote_intro_online()}
	</TextParagraph>

	<SectionSeparator title={m.eote_scene({ number: 1 })} />
	<img alt={m.eote_scene({ number: 1 })} src="/image/custom/eote/eote1.webp" />

	<SectionSeparator title={m.eote_scene({ number: 2 })} />
	<img alt={m.eote_scene({ number: 2 })} src="/image/custom/eote/eote2.webp" />

	<SectionSeparator title={m.eote_scene({ number: 3 })} />
	<img alt={m.eote_scene({ number: 3 })} src="/image/custom/eote/eote3.webp" />

	<SectionSeparator title={m.eote_scene({ number: 4 })} />
	<img alt={m.eote_scene({ number: 4 })} src="/image/custom/eote/eote4.webp" />

	<SectionSeparator title={m.eote_scene({ number: 5 })} />
	<img alt={m.eote_scene({ number: 5 })} src="/image/custom/eote/eote5.webp" />

	<SectionSeparator title={m.eote_scene({ number: 6 })} />
	<img alt={m.eote_scene({ number: 6 })} src="/image/custom/eote/eote6.webp" />

	<SectionSeparator title={m.eote_scene({ number: 7 })} />
	<img alt={m.eote_scene({ number: 7 })} src="/image/custom/eote/eote7.webp" />

	<SectionSeparator title={m.eote_scene({ number: 8 })} />
	<img alt={m.eote_scene({ number: 8 })} src="/image/custom/eote/eote8.webp" />

	<SectionSeparator title={m.eote_scene({ number: 9 })} />
	<img alt={m.eote_scene({ number: 9 })} src="/image/custom/eote/eote9.webp" />

	<SectionSeparator title={m.eote_expedition_team_overview()} />
	<img alt={m.eote_crew()} src="/image/custom/eote/crew.webp" />
</MarginText>

<style>
	img {
		margin: 0 auto;
		width: 100%;
		max-width: 800px;
	}
</style>
