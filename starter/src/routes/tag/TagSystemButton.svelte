<!--
@component
Explains the tags in a popup: what each kind is, how their names work and how cards are counted.
-->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import MarkdownExplainerModal from '$lib/design/components/basic/MarkdownExplainerModal.svelte';
	import tagSystemMd from '$lib/md/tag-system.md?raw';
	import * as m from '$lib/paraglide/messages.js';

	let isOpen = $state(false);
</script>

<Button
	icon={FaIconType.NoticeInfo}
	label={m.tag_explorer_whats()}
	onClick={() => (isOpen = true)}
/>

<MarkdownExplainerModal
	{isOpen}
	keepMounted
	onClose={() => (isOpen = false)}
	source={tagSystemMd}
	title={m.tag_explorer_whats()}
/>
