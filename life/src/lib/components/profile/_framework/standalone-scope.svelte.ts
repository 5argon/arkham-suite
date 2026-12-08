/** Whether the standalone widgets count Standalone Mode plays alone, without side-stories played
 *  inside campaigns. One switch for every widget of the Standalones pages, kept while moving between
 *  them; only offered when the profile tracks Standalone Mode apart. */
class StandaloneScope {
	modeOnly = $state(false);
}

export const standaloneScope = new StandaloneScope();
