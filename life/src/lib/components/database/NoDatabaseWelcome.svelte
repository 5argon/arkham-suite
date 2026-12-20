<!--
@component
The welcome while this browser has no database, in place of every page that needs one: start a new
database, open a saved one, or view someone's profile, which needs none.
-->
<script lang="ts">
	import { BorderedContainer, Button, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import OpenDatabaseFile from './OpenDatabaseFile.svelte';
</script>

<p class="text-primary-700 dark:text-primary-300 mx-auto mb-6 max-w-2xl text-center">
	{m.front_empty_intro()}
</p>
<div class="grid gap-4 lg:grid-cols-3">
	<BorderedContainer>
		<div class="flex h-full flex-col items-center gap-3 p-6 text-center">
			<h2 class="text-primary-900 dark:text-primary-100 text-lg font-semibold">
				{m.front_start_fresh_title()}
			</h2>
			<p class="text-primary-500 dark:text-primary-400 text-sm">
				{m.front_start_fresh_description()}
			</p>
			<Button highlighted label={m.front_create_database()} icon={FaIconType.Add} onClick="/new" />
		</div>
	</BorderedContainer>

	<BorderedContainer>
		<div class="flex h-full flex-col items-center gap-3 p-6 text-center">
			<h2 class="text-primary-900 dark:text-primary-100 text-lg font-semibold">
				{m.front_open_title()}
			</h2>
			<!-- The page the welcome stood in for comes back with the database. -->
			<OpenDatabaseFile onOpened={() => {}} />
		</div>
	</BorderedContainer>

	<BorderedContainer>
		<div class="flex h-full flex-col items-center gap-3 p-6 text-center">
			<h2 class="text-primary-900 dark:text-primary-100 text-lg font-semibold">
				{m.front_shared_title()}
			</h2>
			<p class="text-primary-500 dark:text-primary-400 text-sm">
				{m.front_shared_description()}
			</p>
			<Button label={m.front_shared_button()} icon={FaIconType.Import} onClick="/p/view" />
		</div>
	</BorderedContainer>
</div>
