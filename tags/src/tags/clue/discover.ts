import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeClueDiscover {
  ClueDiscoverAnyLocation = "clue-discover-any-location",
  ClueDiscoverConnectingLocation = "clue-discover-connecting-location",
  ClueDiscoverYourLocation = "clue-discover-your-location",
}

interface TagClueDiscoverBase extends TagBase {
  value: DynamicValue;
  /** Discovered by an ability of its own, not as a skill test's result, on a card that also has a test
   *  (Alton O'Connell spends evidence, Control Variable answers a revealed token): Clue Consequence
   *  leaves it out. */
  noTest?: true;
}

export interface TagClueDiscoverAnyLocation extends TagClueDiscoverBase {
  type: TagTypeClueDiscover.ClueDiscoverAnyLocation;
}

export interface TagClueDiscoverConnectingLocation extends TagClueDiscoverBase {
  type: TagTypeClueDiscover.ClueDiscoverConnectingLocation;
}

export interface TagClueDiscoverYourLocation extends TagClueDiscoverBase {
  type: TagTypeClueDiscover.ClueDiscoverYourLocation;
}
