<!-- @component Your own profiles. Each compiles when you choose to view it, which a short wait shows, then opens. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button, FaIconType, getToastContext, Modal } from '@5argon/arkham-life-ui';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';

	/** However fast it compiles, the wait shows this long, so it reads as a step. */
	const MIN_COMPILE_MS = 600;

	const toast = getToastContext();
	/** The name of the profile compiling. */
	let compiling = $state<string | null>(null);

	async function compileAndView(playerCode: string) {
		const name = databaseStore.profileSubjects(playerCode)[0]?.name ?? playerCode;
		compiling = name;
		const started = performance.now();
		// The wait paints before compiling holds the page.
		await new Promise((painted) => requestAnimationFrame(() => setTimeout(painted)));
		databaseStore.compileProfileNow(playerCode);
		const left = MIN_COMPILE_MS - (performance.now() - started);
		if (left > 0) await new Promise((done) => setTimeout(done, left));
		await goto(`/p/private/${playerCode}`);
		compiling = null;
		toast.success(m.profiles_compiled({ name }));
	}
</script>

<ProfilesPage
	title={m.profiles_view_title()}
	description={m.profiles_view_description()}
	guide="/guides/profiles/view"
>
	{#snippet children(doc)}
		<div class="mb-6 flex flex-wrap justify-center gap-3">
			<Button label={m.profiles_compile_title()} icon={FaIconType.Export} onClick="/p/compile" />
			<Button label={m.viewer_page_title()} icon={FaIconType.Import} onClick="/p/view" />
		</div>
		<ProfileList {doc}>
			{#snippet actions(playerCode)}
				<Button
					label={m.profiles_compile_and_view()}
					icon={FaIconType.ExternalLink}
					onClick={() => compileAndView(playerCode)}
				/>
			{/snippet}
		</ProfileList>
	{/snippet}
</ProfilesPage>

<Modal
	isOpen={compiling !== null}
	onClose={() => {}}
	locked
	title={m.profiles_compile_and_view()}
	maxWidth="sm"
>
	<p class="flex items-center gap-3 py-2 text-black dark:text-white">
		<Spinner />
		{m.profiles_compiling({ name: compiling ?? '' })}
	</p>
</Modal>
