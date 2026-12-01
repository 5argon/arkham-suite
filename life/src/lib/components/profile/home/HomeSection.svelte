<!-- @component A profile's home page: its sections in the navigation band, a group's members, then the page's widgets. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { BorderedContainer, SectionSeparator, UserDisplay } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { homeNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
</script>

<ProfilePane title={m.home_page_title()} nav={homeNav}>
	{#snippet children(data)}
		{#if data.subject.kind === 'group' && data.subject.members.length}
			<div class="mb-6">
				<SectionSeparator title={m.home_members_title()} />
				<BorderedContainer>
					<div class="flex flex-wrap gap-4 p-4">
						{#each data.subject.members as member, i (i)}
							<UserDisplay
								username={member.name}
								card={member.iconCardCode ? (cardByCode(member.iconCardCode) ?? null) : null}
								size="sm"
							/>
						{/each}
					</div>
				</BorderedContainer>
			</div>
		{/if}

		<ProfileWidgets rows={data.settings.panes.home} payload={data} />
	{/snippet}
</ProfilePane>
