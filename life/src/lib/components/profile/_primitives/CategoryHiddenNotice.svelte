<!-- @component Shown in place of a profile page while what it needs is hidden: by the profile's settings, by this build, or by the viewer. -->
<script lang="ts">
	import { BorderedContainer, Button, HelpParagraph } from '@5argon/arkham-life-ui';

	let {
		text,
		action
	}: {
		text: string;
		/** What shows the page, or where it can be turned on, when the viewer can. */
		action?: { label: string; onClick: string | (() => void) };
	} = $props();
</script>

<div class="mt-6">
	<BorderedContainer>
		<div class="flex flex-col items-center gap-3 p-8 text-center">
			<HelpParagraph>{text}</HelpParagraph>
			{#if action}
				<Button highlighted label={action.label} onClick={action.onClick} />
			{/if}
		</div>
	</BorderedContainer>
</div>
