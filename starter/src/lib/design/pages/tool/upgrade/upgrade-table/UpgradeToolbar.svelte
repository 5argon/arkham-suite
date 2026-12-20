<script lang="ts">
	import type { GlobalSettings } from '$lib/proto/generated/global_settings';
	import type { ToolbarEvents } from '$lib/tool/upgrade/upgrade-table/table-events';
	import { Button, ButtonGroup, Checkbox, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	import type { CardResolver } from '@5argon/arkham-kohaku';

	interface Props {
		toolbarEvents: ToolbarEvents;
		cardResolver: CardResolver;
		gs: GlobalSettings;
	}

	let { toolbarEvents, cardResolver, gs }: Props = $props();

	let tabooChecked = $derived(gs.taboo);
</script>

<div class="p-4">
	<ButtonGroup>
		<Button
			icon={FaIconType.Add}
			label={m.tool_upgrade_card_row()}
			onClick={toolbarEvents.onAddCardRow}
		/>
		<Button
			icon={FaIconType.Add}
			label={m.tool_upgrade_divider_row()}
			onClick={toolbarEvents.onAddDividerRow}
		/>
		<Button icon={FaIconType.Delete} label={m.common_clear()} onClick={toolbarEvents.onClear} />
		<Button
			icon={FaIconType.Export}
			label={m.tool_upgrade_export()}
			onClick={() => toolbarEvents.onExportMarkdown(cardResolver)}
		/>
		<Checkbox
			bind:checked={tabooChecked}
			label={m.tool_upgrade_latest_taboo()}
			onChange={() => toolbarEvents.onTabooToggle(tabooChecked)}
		/>
	</ButtonGroup>
</div>
