<!-- @component Your own profiles. Each compiles when you choose to view it, which a short wait shows, then opens. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button, FaIconType, getToastContext } from '@5argon/arkham-life-ui';
	import ProfileList from '$lib/components/profiles/ProfileList.svelte';
	import ProfilesPage from '$lib/components/profiles/ProfilesPage.svelte';
	import WaitModal, { waitModalShown } from '$lib/components/WaitModal.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';

	/** However fast it compiles, the wait shows this long, so it reads as a step. */
	const MIN_COMPILE_MS = 600;

	const toast = getToastContext();
	/** The profile compiling: its name, and whether it is a play group's. */
	let compiling = $state<{ name: string; group: boolean } | null>(null);

	async function compileAndView(playerCode: string) {
		const subject = databaseStore.profileSubjects(playerCode)[0];
		const name = subject?.name ?? playerCode;
		const group = subject?.kind === 'group';
		compiling = { name, group };
		const started = performance.now();
		await waitModalShown();
		databaseStore.compileProfileNow(playerCode);
		const left = MIN_COMPILE_MS - (performance.now() - started);
		if (left > 0) await new Promise((done) => setTimeout(done, left));
		await goto(`/p/private/${playerCode}`);
		compiling = null;
		toast.success(group ? m.profiles_compiled_play_group({ name }) : m.profiles_compiled({ name }));
	}
</script>

<ProfilesPage
	title={m.profiles_view_title()}
	description={m.profiles_view_description()}
	guide="/guides/profiles/viewing"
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

<WaitModal
	isOpen={compiling !== null}
	title={m.profiles_compile_and_view()}
	message={compiling?.group
		? m.profiles_compiling_play_group({ name: compiling.name })
		: m.profiles_compiling({ name: compiling?.name ?? '' })}
/>
