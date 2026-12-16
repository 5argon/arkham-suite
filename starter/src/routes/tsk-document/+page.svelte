<script lang="ts">
	import {
		Button,
		LinkList,
		MarginFull,
		MarginText,
		PageLead,
		SectionSeparator,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';

	var showSpoilerFirst = $state(false);
	var showSpoiler = $state(false);
</script>

<OpenGraph
	description={m.tsk_document_description()}
	image="image/resource/tskdoc.webp"
	title={m.common_tsk_document_title()}
	url="/tsk-document"
/>

<MarginFull>
	<PageLead title={m.common_tsk_document_title()} />
</MarginFull>

<MarginText>
	{#if !showSpoilerFirst}
		<TextParagraph>
			{m.tsk_document_spoiler_intro()}
		</TextParagraph>

		<Button
			label={m.tsk_document_proceed()}
			onClick={() => {
				showSpoilerFirst = true;
			}}
		/>
	{:else}
		<TextParagraph>
			{m.tsk_document_peek_before_peek()} <b>{m.tsk_document_peek()}</b>
			{m.tsk_document_peek_after_peek()}
		</TextParagraph>

		<TextParagraph>
			{m.tsk_document_scattered()}
		</TextParagraph>

		<TextParagraph>
			{m.tsk_document_accidental_peek_risk()}
		</TextParagraph>

		<TextParagraph>
			{m.tsk_document_just_the_documents_before()} <b>{m.tsk_document_just_the_documents()}</b>
			{m.tsk_document_just_the_documents_after()}
		</TextParagraph>

		<TextParagraph>
			{m.tsk_document_view_on_phone()}
		</TextParagraph>

		<SectionSeparator title={m.tsk_document_printable_a4_files()} />

		<TextParagraph>
			{m.tsk_document_enlarged()}
		</TextParagraph>

		<LinkList
			items={[
				{
					href: '/image/custom/tsk-document/tsk-dossier-bw.pdf',
					label: m.tsk_document_black_and_white(),
					target: '_self'
				},
				{
					href: '/image/custom/tsk-document/tsk-dossier-color.pdf',
					label: m.tsk_document_color(),
					target: '_self'
				}
			]}
		/>

		<SectionSeparator title={m.tsk_document_view_online()} />

		{#if !showSpoiler}
			<TextParagraph>{m.tsk_document_not_a_spoiler()}</TextParagraph>
			<Button
				label={m.tsk_document_show_all_documents()}
				onClick={() => {
					showSpoiler = true;
				}}
			/>
		{:else}
			<div class="flex-outer">
				<img src="/image/custom/tsk-document/11-B.png" alt="11-B" />
				<img src="/image/custom/tsk-document/16-D.png" alt="16-D" />
				<img src="/image/custom/tsk-document/21-F.png" alt="21-F" />
				<img src="/image/custom/tsk-document/26-G1-6.png" alt="26-G1-6" />
				<img src="/image/custom/tsk-document/28-I.png" alt="28-I" />
				<img src="/image/custom/tsk-document/32-J.png" alt="32-J" />
				<img src="/image/custom/tsk-document/33-K.png" alt="33-K" />
				<img src="/image/custom/tsk-document/37-M.png" alt="37-M" />
				<img src="/image/custom/tsk-document/38-N.png" alt="38-N" />
				<img src="/image/custom/tsk-document/49-R.png" alt="49-R" />
				<img src="/image/custom/tsk-document/52-U.png" alt="52-U" />
				<img src="/image/custom/tsk-document/53-V.png" alt="53-V" />
				<img src="/image/custom/tsk-document/54-W.png" alt="54-W" />
				<img src="/image/custom/tsk-document/55-X.png" alt="55-X" />
			</div>
		{/if}
	{/if}
</MarginText>

<style>
	img {
		max-width: 450px;
	}
</style>
