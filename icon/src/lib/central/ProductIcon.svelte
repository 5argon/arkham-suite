<script lang="ts">
  import type { Product } from "@5argon/arkham-kohaku";
  import { productIcons } from "./icon-loaders.js";

  interface Prop {
    product: Product;
  }
  const { product }: Prop = $props();

  const iconComponent = $derived(productIcons[product]());
</script>

{#await iconComponent}
  <!-- Holds the icon's 1em box so nothing shifts when it arrives. -->
  <span class="icon-loading" aria-hidden="true"></span>
{:then module}
  {@const Icon = module.default}
  <Icon />
{:catch error}
  <!-- Error fallback -->
  <div class="icon-error" aria-label="Icon failed to load">
    <span>⚠</span>
  </div>
{/await}

<style>
  .icon-loading {
    display: inline-block;
    width: 1em;
    height: 1em;
  }
</style>
