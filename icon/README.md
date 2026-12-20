# @5argon/arkham-icon

The game's icons as Svelte components.

```svelte
<script>
	import { ProductIcon, Health } from '@5argon/arkham-icon';
	import { Product } from '@5argon/arkham-kohaku';
</script>

<ProductIcon product={Product.CoreSet} />
<Health />
```

- `src/lib/central`: components that take a kohaku enum (product, encounter set, chaos token, slot, inline
  icon) and draw its icon. A new enum value needs its icon in `icon-loaders.ts`, or in `SlotIcon.svelte`.
- `src/lib/individual/svelte`: one component per icon, written by `yarn generate`. Never edit these.

## Adding icons

`yarn generate` (Deno) reads `tool/selection.json`, `tool/style.css` and `tool/svg/`, which are ArkhamCards'
IcoMoon export, then the SVGs in `tool/svg-arkham-build/` and `tool/svg-traced/`. Run `yarn package` after,
since the other packages read `dist`.
