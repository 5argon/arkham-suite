<script lang="ts">
  import type { ArkhamInlineIcon } from "@5argon/arkham-kohaku";
  import { inlineIcons } from "./icon-loaders.js";

  interface Prop {
    icon: ArkhamInlineIcon;
  }
  const { icon }: Prop = $props();

  const iconComponent = $derived(inlineIcons[icon]());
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

  .icon-error {
    display: inline;
    font-size: 0.75em;
  }
</style>
