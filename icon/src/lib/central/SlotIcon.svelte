<script lang="ts">
  import { Slot } from "@5argon/arkham-kohaku";
  import type { Component } from "svelte";
  import Accessory from "../individual/svelte/Accessory.svelte";
  import Ally from "../individual/svelte/Ally.svelte";
  import Arcane from "../individual/svelte/Arcane.svelte";
  import ArcaneX2 from "../individual/svelte/ArcaneX2.svelte";
  import Body from "../individual/svelte/Body.svelte";
  import Hand from "../individual/svelte/Hand.svelte";
  import HandX2 from "../individual/svelte/HandX2.svelte";
  import Head from "../individual/svelte/Head.svelte";
  import Tarot from "../individual/svelte/Tarot.svelte";

  interface Prop {
    slot: Slot;
  }
  const { slot }: Prop = $props();

  /** The icon printed on an asset for each slot it takes. */
  const ICONS: Record<Slot, Component> = {
    [Slot.Accessory]: Accessory,
    [Slot.Ally]: Ally,
    [Slot.Arcane]: Arcane,
    [Slot.ArcaneX2]: ArcaneX2,
    [Slot.Body]: Body,
    [Slot.Hand]: Hand,
    [Slot.HandX2]: HandX2,
    [Slot.Head]: Head,
    [Slot.Tarot]: Tarot,
  };
  const Icon = $derived(ICONS[slot]);
</script>

<Icon />
