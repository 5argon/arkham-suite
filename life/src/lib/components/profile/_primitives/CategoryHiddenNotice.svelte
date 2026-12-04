<!-- @component Shown in place of a profile page while the profile's settings hide what it needs. -->
<script lang="ts">
	import { BorderedContainer, HelpParagraph } from '@5argon/arkham-life-ui';

	let { text }: { text: string } = $props();
</script>

<div class="mt-6">
	<BorderedContainer>
		<div class="p-8"><HelpParagraph>{text}</HelpParagraph></div>
	</BorderedContainer>
</div>
