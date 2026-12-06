<!--
@component
One of The Drowned City's 26 alien glyphs, by its campaign log id (`tdc_rune_a` … `tdc_rune_z`).
An unknown id draws nothing.
-->
<script lang="ts">
  import type { Component } from "svelte";
  import TdcRuneA from "../individual/svelte/TdcRuneA.svelte";
  import TdcRuneB from "../individual/svelte/TdcRuneB.svelte";
  import TdcRuneC from "../individual/svelte/TdcRuneC.svelte";
  import TdcRuneD from "../individual/svelte/TdcRuneD.svelte";
  import TdcRuneE from "../individual/svelte/TdcRuneE.svelte";
  import TdcRuneF from "../individual/svelte/TdcRuneF.svelte";
  import TdcRuneG from "../individual/svelte/TdcRuneG.svelte";
  import TdcRuneH from "../individual/svelte/TdcRuneH.svelte";
  import TdcRuneI from "../individual/svelte/TdcRuneI.svelte";
  import TdcRuneJ from "../individual/svelte/TdcRuneJ.svelte";
  import TdcRuneK from "../individual/svelte/TdcRuneK.svelte";
  import TdcRuneL from "../individual/svelte/TdcRuneL.svelte";
  import TdcRuneM from "../individual/svelte/TdcRuneM.svelte";
  import TdcRuneN from "../individual/svelte/TdcRuneN.svelte";
  import TdcRuneO from "../individual/svelte/TdcRuneO.svelte";
  import TdcRuneP from "../individual/svelte/TdcRuneP.svelte";
  import TdcRuneQ from "../individual/svelte/TdcRuneQ.svelte";
  import TdcRuneR from "../individual/svelte/TdcRuneR.svelte";
  import TdcRuneS from "../individual/svelte/TdcRuneS.svelte";
  import TdcRuneT from "../individual/svelte/TdcRuneT.svelte";
  import TdcRuneU from "../individual/svelte/TdcRuneU.svelte";
  import TdcRuneV from "../individual/svelte/TdcRuneV.svelte";
  import TdcRuneW from "../individual/svelte/TdcRuneW.svelte";
  import TdcRuneX from "../individual/svelte/TdcRuneX.svelte";
  import TdcRuneY from "../individual/svelte/TdcRuneY.svelte";
  import TdcRuneZ from "../individual/svelte/TdcRuneZ.svelte";

  interface Prop {
    glyph: string;
  }
  const { glyph }: Prop = $props();

  const ICONS: Record<string, Component> = {
    tdc_rune_a: TdcRuneA,
    tdc_rune_b: TdcRuneB,
    tdc_rune_c: TdcRuneC,
    tdc_rune_d: TdcRuneD,
    tdc_rune_e: TdcRuneE,
    tdc_rune_f: TdcRuneF,
    tdc_rune_g: TdcRuneG,
    tdc_rune_h: TdcRuneH,
    tdc_rune_i: TdcRuneI,
    tdc_rune_j: TdcRuneJ,
    tdc_rune_k: TdcRuneK,
    tdc_rune_l: TdcRuneL,
    tdc_rune_m: TdcRuneM,
    tdc_rune_n: TdcRuneN,
    tdc_rune_o: TdcRuneO,
    tdc_rune_p: TdcRuneP,
    tdc_rune_q: TdcRuneQ,
    tdc_rune_r: TdcRuneR,
    tdc_rune_s: TdcRuneS,
    tdc_rune_t: TdcRuneT,
    tdc_rune_u: TdcRuneU,
    tdc_rune_v: TdcRuneV,
    tdc_rune_w: TdcRuneW,
    tdc_rune_x: TdcRuneX,
    tdc_rune_y: TdcRuneY,
    tdc_rune_z: TdcRuneZ,
  };
  const Icon = $derived(ICONS[glyph]);
</script>

{#if Icon}
  <Icon />
{/if}
