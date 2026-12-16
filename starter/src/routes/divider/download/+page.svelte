<script context="module" lang="ts">
	import jsonDir from './divider-dir.json';

	interface Language {
		code: string;
		text: string;
	}

	interface DividerDir {
		folder: string;
		items: string[];
	}
</script>

<script lang="ts">
	import { dividerData } from './divider-data';
	import { Button, PageLead, SectionSeparator } from '@5argon/arkham-life-ui';
	import { Campaign } from '@5argon/arkham-kohaku';
	import { u as stringUtils } from '@5argon/arkham-string';
	import * as m from '$lib/paraglide/messages.js';

	let selectedLanguageIndex = 0;
	let selectedOuterIndex = 0;
	let selectedInnerIndex = 0;
	const languages: Language[] = [
		{ code: 'en', text: m.divider_language_english() },
		{ code: 'de', text: m.divider_language_german() },
		{ code: 'it', text: m.divider_language_italian() },
		{ code: 'ru', text: m.divider_language_russian() },
		{ code: 'es', text: m.divider_language_spanish() },
		{ code: 'fr', text: m.divider_language_french() },
		{ code: 'pt', text: m.divider_language_portuguese() },
		{ code: 'pl', text: m.divider_language_polish() },
		{ code: 'cs', text: m.divider_language_czech() },
		{ code: 'th', text: m.divider_language_thai() },
		{ code: 'hu', text: m.divider_language_hungarian() }
	];
	const dirs = jsonDir as DividerDir[];

	$: selectedLanguage = languages[selectedLanguageIndex];
	$: selectedOuter = dividerData[selectedOuterIndex];
	$: selectedInner = selectedOuter.items[selectedInnerIndex];
	let finalDisplays: string[] = [];
	$: {
		if (selectedOuter.items.length > selectedInnerIndex) {
			const selectedInner = selectedOuter.items[selectedInnerIndex];
			const s = dirs.find((x) => x.folder === selectedInner.name + ' x' + selectedInner.count);
			if (s !== undefined) {
				finalDisplays = s.items.map((_, i) => {
					return getPreviewUrl(selectedLanguage.code, selectedInner.name, selectedInner.count, i);
				});
			}
		}
	}

	function getPreviewUrl(langCode: string, name: string, count: number, index: number): string {
		const nameAndCount = name + ' x' + count;
		const dir = dirs.find((x) => x.folder === nameAndCount);
		if (dir !== undefined) {
			const url = [
				'/image',
				'divider',
				langCode,
				nameAndCount,
				langCode + '_' + name + '_' + dir.items[index]
			].join('/');
			return url;
		}
		return '';
	}
</script>

<svelte:head>
	<title>{m.divider_download_page_title()}</title>
</svelte:head>

<PageLead title={m.divider_download_title()} />

<p>
	<a href="/divider">{m.divider_back_to_main()}</a>
</p>

<p>
	{m.divider_download_moving_to_drive()}
</p>

<Button
	label={m.divider_go_to_google_drive()}
	onClick={() => {
		window.open(
			'https://drive.google.com/drive/folders/1WdXXcRYv4CfTCN_XUb29eX-e84oXxazp?usp=share_link',
			'_blank'
		);
	}}
/>

<SectionSeparator title={m.divider_available_languages()} />

<ul>
	{#each languages as l (l.code)}
		<li>{m.divider_language_folder({ language: l.text, code: l.code })}</li>
	{/each}
</ul>

<SectionSeparator title={m.divider_premade_pdf_english_only()} />

<img alt="PDF" src="/image/documentation/divider/pdf.webp" />

<p>
	{m.divider_premade_pdf_about()}
</p>

<p>
	{m.divider_premade_pdf_disadvantage()}
</p>

<ul>
	<li>
		<a
			href="https://drive.google.com/file/d/1wN-ZsYtzIhRgoL4iMHm4BPDhHOXTR5l0/view?usp=share_link"
			target="_blank"
			><b
				>{m.divider_all_campaign_link({
					first: stringUtils.campaignName(Campaign.NightOfTheZealot),
					last: stringUtils.campaignName(Campaign.TheFeastOfHemlockVale)
				})}</b
			></a
		>{m.divider_all_campaign_after_link()}
	</li>
	<li>
		<a
			href="https://drive.google.com/file/d/1wXM8Yj_z1IhBA_7UyB49N3jSP5wf6O0W/view?usp=share_link"
			target="_blank"><b>{m.divider_player_card_link()}</b></a
		>{m.divider_player_card_after_link()}
	</li>
</ul>

<style>
	img {
		max-width: 400px;
		margin: 0 auto;
	}
</style>
