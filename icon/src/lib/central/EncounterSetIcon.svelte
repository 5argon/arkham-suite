<script lang="ts">
  import type { EncounterSet } from "@5argon/arkham-kohaku";
  import { encounterSetIcons } from "./icon-loaders.js";

  interface Prop {
    encounterSet: EncounterSet;
  }
  const { encounterSet }: Prop = $props();

  const iconComponent = $derived(encounterSetIcons[encounterSet]());
</script>

{#await iconComponent}
  <!-- Holds the icon's 1em box so nothing shifts when it arrives. -->
  <span class="icon-loading" aria-hidden="true"></span>
{:then module}
  {@const Icon = module.default}
  <Icon />
{:catch error}
  <!-- Error fallback -->
  <span class="icon-error" aria-label="Icon failed to load">⚠</span>
{/await}

<style>
  .icon-loading {
    display: inline-block;
    width: 1em;
    height: 1em;
  }
</style>
