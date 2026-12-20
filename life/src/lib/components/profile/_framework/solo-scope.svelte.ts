/** Whether the solo play view's top pages show the player's true solo plays alone, without
 *  multi-handed solo ones. One switch for every widget there, kept while moving between pages; only
 *  offered when the profile counts true solo apart. */
class SoloScope {
	trueSoloOnly = $state(false);
}

export const soloScope = new SoloScope();
