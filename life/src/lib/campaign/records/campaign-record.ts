import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { StandaloneEntry } from './recorded-state';

/** One recorded play as the profile aggregates see it: the campaign-data projection of its log plus
 *  the Extra-tab inputs and the few deck/roster facts the builders need. */
export interface CampaignRecord {
	campaignCode: string;
	recorded: RecordedCampaignState;
	/** Manual achievement ticks: `def.id` and `def.id::itemId`. */
	manual: ReadonlySet<string>;
	/** The counts kept for achievements tallied across scenarios, by achievement id. */
	tallies?: Readonly<Record<string, number>>;
	/** Extra: per-scenario earned XP / victory display. */
	scenarioXp?: Record<string, number>;
	/** Extra: `"scenario.choiceId"` → chosen value. */
	scenarioChoices?: Record<string, string>;
	/** Scenario id → resolution reached: the Extra tab's, else the one the log names
	 *  ({@link logResolutions}). */
	scenarioResolutions?: Record<string, string>;
	/** The Boons the play had, an epic campaign's for each of its campaigns; Refractions among them.
	 *  The Ultimatums are `recorded.ultimatums`. */
	boons?: readonly string[];
	/** From the campaign log alone: each scenario its notes show was played → the first-choice
	 *  resolutions they allow (one when the log names it, empty when they fit none). */
	logResolutions?: Record<string, string[]>;
	/** Extra: scenario ids marked skipped. */
	scenarioSkipped?: string[];
	/** `#name#` card-choice picks from the raw log args: composite entry key → chosen item id. */
	nameChoices?: Record<string, string>;
	/** Scenarios in the order their log entries were recorded (the play route). */
	route?: string[];
	/** Extra: TSK solver tier picks, `"<scenarioId>.<level|version>"` → option id. */
	scenarioTiers?: Record<string, string>;
	/** Scarlet Key item id → the non-NPC investigator codes that bore it. */
	scarletKeyBearers?: Record<string, string[]>;
	/** Card codes erased from existence (TSK), in log order. */
	erasedCards?: string[];
	/** Investigator codes possessed at the end of Dim Carcosa. */
	possessedInvestigators?: string[];
	/** For a family that reads a card across deck versions (TFA's Poisoned): each subject deck's
	 *  copies of that card in every version, oldest first. */
	cardTrails?: { deckId: string; investigator: string; code: string; counts: number[] }[];
	/** Investigator codes the profile subject played in this campaign (from its decks). */
	subjectInvestigators?: string[];
	/** Every investigator of the play, the subject's and their teammates', by canonical code. */
	investigators?: string[];
	/** Every subject deck held only Core / Revised Core / Core 2026 cards with a non-parallel
	 *  investigator. */
	coreOnly?: boolean;
	finishDate?: number | null;
	playerCount?: number | null;
	/** A 1-player play where one person piloted several decks. */
	multiHanded?: boolean;
	/** Its hands, once numbered (`numberedHands`). */
	hands?: number;
	/** Extra: standalone scenarios played inside this campaign. */
	standalones?: StandaloneEntry[];
	/** The database campaign id; joins deck-derived data at payload assembly. */
	campaignId?: string;
	/** Its campaign's index in the profile's `playIds`, which a count records it by (`Tally.plays`). */
	playIndex?: number;
	/** TDE interconnected play: composite keys transcribed from the sibling campaign's log. */
	linked?: ReadonlySet<string>;
}
