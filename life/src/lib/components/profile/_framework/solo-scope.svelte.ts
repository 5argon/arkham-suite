/** Whether a solo play view's widgets count true solo plays alone, without multi-handed solo ones. One
 *  switch for every such widget, kept while moving between pages; only offered when the profile counts
 *  true solo apart. */
class SoloScope {
	trueSoloOnly = $state(false);
}

export const soloScope = new SoloScope();
