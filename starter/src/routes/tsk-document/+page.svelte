<script lang="ts">
	import {
		Button,
		ButtonGroup,
		FaIconType,
		Foldout,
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

	/**
	 * Each document as its first lines, which opens its picture. `height` is the picture's, for the
	 * 1350 px all of them are wide.
	 */
	const documents = [
		{ file: '11-B', image: '11-B', height: 1696, details: m.tsk_document_details_11_b },
		{ file: '16-D', image: '16-D', height: 2052, details: m.tsk_document_details_16_d },
		{ file: '21-F', image: '21-F', height: 1586, details: m.tsk_document_details_21_f },
		{ file: '26-G1-6', image: '26-G1-6', height: 862, details: m.tsk_document_details_26_g1_6 },
		{ file: '28-I', image: '28-I', height: 1731, details: m.tsk_document_details_28_i },
		{ file: '32-J', image: '32-J', height: 828, details: m.tsk_document_details_32_j },
		{ file: '33-K', image: '33-K', height: 1578, details: m.tsk_document_details_33_k },
		{ file: '37-M', image: '37-M', height: 1188, details: m.tsk_document_details_37_m },
		{ file: '38-N', image: '38-N', height: 1602, details: m.tsk_document_details_38_n },
		{ file: '49-R', image: '49-R', height: 754, details: m.tsk_document_details_49_r },
		{ file: '52-U', image: '52-U', height: 785, details: m.tsk_document_details_52_u },
		{ file: '53-V', image: '53-V', height: 1367, details: m.tsk_document_details_53_v },
		{ file: '54-W', image: '54-W', height: 1375, details: m.tsk_document_details_54_w },
		{ file: '44-O/55-X', image: '55-X', height: 640, details: m.tsk_document_details_44_o_55_x }
	];
	// Two columns on their own, so opening a document only moves the ones below it.
	const half = Math.ceil(documents.length / 2);
	const columns = [documents.slice(0, half), documents.slice(half)];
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

		<ButtonGroup align="start">
			<Button
				icon={FaIconType.ExternalLink}
				label={m.tsk_document_black_and_white()}
				onClick="https://drive.google.com/file/d/1Ca_d8_zsqDDR-LeyUgmTqPcCLZPJ_FsJ/view?usp=share_link"
			/>
			<Button
				icon={FaIconType.ExternalLink}
				label={m.tsk_document_color()}
				onClick="https://drive.google.com/file/d/10VhHZqkGRv_i_TvEDY76fag4PggLMJPf/view?usp=share_link"
			/>
		</ButtonGroup>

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
			<div class="my-4 flex flex-col md:flex-row md:gap-3">
				{#each columns as column, i (i)}
					<div class="min-w-0 md:flex-1">
						{#each column as { file, image, height, details } (file)}
							<Foldout title={m.tsk_document_file({ file })}>
								{#snippet subtitle()}
									<span class="whitespace-pre-line">{details()}</span>
								{/snippet}
								<img
									alt={m.tsk_document_file({ file })}
									class="h-auto w-full"
									{height}
									src="/image/custom/tsk-document/{image}.webp"
									width="1350"
								/>
							</Foldout>
						{/each}
					</div>
				{/each}
			</div>
		{/if}
	{/if}
</MarginText>
