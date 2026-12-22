/**
 * Font Awesome icon types used in the application.
 * `FaIcon` maps each one to its name in the icon font.
 */
export enum FaIconType {
	Customizable,
	Bonded,
	Exceptional,
	Permanent,
	Investigator,
	Weakness,
	AnyWeakness,
	Myriad,
	Specialist,
	Advanced,
	Reward,
	Researched,
	Fast,
	Starting,
	Dreaming,

	Ultimatum,
	Boon,

	EncounterSubset,
	Dropdown,
	LeftSingle,
	LeftDouble,
	RightSingle,
	RightDouble,
	ArrowUp,
	/** A list of what is on the page, to jump to. */
	Contents,
	ArrowUpAdd,
	ArrowDown,
	ArrowDownAdd,
	Import,
	Export,
	Add,
	Edit,
	Back,
	ArrowLeftBordered,
	ArrowRightBordered,
	Delete,
	DeleteList,
	Unlock,
	Collapse,
	InvestigatorRestriction,
	NoticeInfo,
	NoticeSuccess,
	NoticeError,
	Loading,
	Manual,
	Plus,
	Minus,
	Grip,
	SectionSeparator,
	SetupReferenceNotes,
	SetupReferenceAdditionalCards,
	SetupReferenceSetupChanges,
	SetupReferenceExplorationDeck,
	SetupReferenceSpectralDeck,
	SetupReferenceConcealedMiniCards,

	UpgradePlannerUpgradeTo,
	UpgradePlannerAdd,
	UpgradePlannerXpUnlock,
	UpgradePlannerXpLock,

	CardViewModeScans,
	CardViewModeList,
	CardViewModeIcons,
	GroupingSorting,

	CheckBox,
	CheckBoxChecked,
	Expand,
	Experience,
	FoldoutRight,
	FoldoutDown,
	Reset,
	Redo,
	Broom,
	Swap,
	Clear,
	CloseModal,
	ExternalLink,
	Logout,

	/** People who play together, in front of their group's name. */
	PlayGroup,

	/** Widget depends on data from the "Extra" archive tab. */
	WidgetRequiresExtra,

	/** A log entry contributed by a standalone scenario played inside the campaign. */
	StandaloneSource,
	/** Epic Campaign Mode: an investigator carried on from an earlier campaign. */
	EpicCampaignMode,
	/** Epic Campaign Mode: delete the last campaign of the chain. */
	EpicCampaignDeleteLast,

	/** A key (The Scarlet Keys). */
	Key,

	/** An earnable achievement (the marker/bullet). */
	Achievement,
	/** Achievement that must be ticked by hand (no campaign-log trace). */
	AchievementManual,
	/** Achievement auto-derived from the recorded campaign log. */
	AchievementInferred,
	/** Achievement auto-derived, but only with the per-scenario "Extra" inputs (not the log alone). */
	AchievementInferredExtra,
	/** Achievement tracked across campaigns: progress carries from one playthrough to the next. */
	AchievementAcrossCampaigns,
	/** Achievement tallied across the scenarios of one campaign. */
	AchievementTally,
	/** Achievement that is a rule to keep (do, or never do) through one campaign. */
	AchievementRule,
	/** Achievement earnable only in a Return To box. */
	AchievementReturnToOnly,
	/** Achievement that needs a specific player card or investigator. */
	AchievementNeedsCards,

	Map,

	Randomize,
	Magnify,

	Video,
	Audio,
	Article,
	Written,
	Clock,
	Calendar,

	GoodStats,
	DoubleCommit,
	Health,
	Sanity,
	Resource,
	DrawCards,
	RuleReference,

	EndingWin,
	EndingBetterWin,
	EndingLoss,
	/** A special / rival-faction ending. */
	EndingSpecial,
	Search,
	/** Marked as a favourite or frequent choice. */
	Star,
	/** Crossing a written line out. */
	Strikethrough,
	/** A tick in a box. */
	Check,
	/** A photo attached to a play. */
	Photo,

	Tag,
	Tags,
	/** Tags whose names start the same. */
	TagPrefix,
	/** Tags and prefixes about the same part of the game. */
	TagCategory,
	/** Every tag's name on one page. */
	TagCheatSheet
}
