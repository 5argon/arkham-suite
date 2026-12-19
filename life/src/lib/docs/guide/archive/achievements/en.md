---
title: 'The Achievements Tab'
order: 4
---

One of the top goals of this site is that one can mark achievements per campaign, and then the profile summarizes them all. **Achievements** in [Compile Settings](/guides/compile-settings/campaigns#achievements) can control whether you care about achievements enough to show them in your profile or not.

## Automatic inference categorization

![Five achievements of Return to The Forgotten Age. One is earned from the log, one is not, two are ticked by hand, with a tally and with Attempting, and one also reads the difficulty](./rows.webp)

A major feature and headache of this site is to allow players to "accidentally" earn achievements as if they are playing Steam games, where a surprise popup shows even if they aren't trying to do anything special.

This calls for categorization of all achievements in the game, whether it is the manual kind, or it is possible to implement hidden logic behind it to do the homework for you. I use different icons for the categorization.

- **Fully automatic**: Meaning that it is 100% sure you'll earn the achievement as long as you entered the campaign log and the [Earned Story Assets/Weaknesses](/guides/archive/players-and-decks#earned-story-assets-weaknesses) correctly. Manual checking is disabled for these achievements to encourage correctly entering the logs. You can click the icon to see the requirements to get it checked. This means it also works for [Log-only Mode](/guides/log-only-mode).

  ![Elementary, Dear Dawson, earned from the campaign log and without a checkbox](./full-auto.webp)

- **Semi-automatic**: Needs more than the recording space in the official logs to infer, such as play difficulty, or **Extra** tab answers like which resolution you got in some scenarios. In this case there's a high chance that a pen-and-paper player will not have enough data to get it checked automatically, so I'm relaxing the checkbox so it can be checked by hand.

  ![The Cuckoo's Nest, read from the campaign log and other tabs, with a checkbox to tick by hand](./semi-auto.webp)

- **Manual**: No way it knows you earned this one unless you check it on your own. (Unless it's the tally kind, and you've just entered a tally number that reaches the earning threshold.)

  ![Full Build, only ticked by hand](./manual.webp)

If a campaign archive is set to [Ending only](/guides/archive/general#ending-only), you won't be able to earn most fully automatic achievements.

### Inspecting the automatic inference

![The conditions of Who Needs Any of This Junk?: the campaign was won, which is met, and no supplies recorded, which is not](./conditions.webp)

Click the icon representing the inference categorization to show a modal with details on how you could get it checked. Try this if you think you should have earned it but it is not. (And perhaps submit a bug report if it still looks wrong.)

[Campaign Quirks](/guides/campaign-quirks) explains the achievements that are inferred in an unexpected way.

## Tracking categorization

I've categorized the achievements by how they are tracked too, in addition to inference possibility. These are also rendered as another set of icons.

- **Tracked across campaigns**: The official log expects you to check what you could do in a single run, then in the next run you try to go for the remaining boxes and eventually complete the list. In a campaign archive, please mark only what you earned in this particular run. (In the real achievement list, you write a checkmark into the back of the book which is already carried over across runs.)

  ![The Gang's All Here in two runs. The first ticks Professor Warren Rice, Zebulon Whateley and Earl Sawyer, and the second ticks the two left](./across-campaigns.webp)

- **Tallied across scenarios**: Requires keeping a number throughout the campaign, but is reset when starting the campaign again. The campaign archive provides a bonus tally space that you can use while the campaign is still ongoing, perhaps the archive is in [Draft Mode](/guides/archive/general#draft-mode) at that time. Even if you can't quite get the tally to the goal, leave the number there as some widgets might be interested in the highest count you managed to get. You can also tally above the target count. If the tally reaches the earning threshold, it will check the box for you.

  ![Gone Fishing with a tally of 14 out of 20](./tally.webp)

- **Campaign-wide rule**: An achievement that becomes invalid as soon as you break the rule at any point in the campaign. There's a space provided to note whether you are trying to get this or you've already failed it. It might be useful as a memo for a campaign archive in **Draft Mode**.

  ![Bigger Fish to Fry, marked Attempting](./rule.webp)

- **'Return To' only**: The requirement is impossible to satisfy without the Return To cards.

  ![The Path of Death, only in Return to The Path to Carcosa](./return-to.webp)

- **Requires a specific player card**: The achievement asks for specific player cards, and so you need to be mindful about deckbuilding when trying to get it.

  ![Sorry, I'm All Out of Dog Puns, which asks for Anyu and other assets with Dog in their title](./player-card.webp)