---
title: 'The Extra Tab'
order: 2
---

The **Extra** tab records details that ArkhamCards' final campaign log doesn't capture on its own,
so the profile's per-scenario widgets have something to show. For each scenario you can record:

- **Victory display**: the Victory Points (VP) you banked that scenario. A scenario that also gives
  experience another way, such as one per clue on a card, asks for its **Experience** total instead.
- **Resolution**: which ending you reached.
- **Scenario-specific inputs**, such as the civilians rescued and slain in Dead Heat, or the targets
  kept in Sanguine Shadows.

The **side-story** scenarios played inside the campaign are picked on the General tab, under
**Side-story scenarios played**, and their log entries go in the Logs tab, under Campaign Notes. The
Extra tab has a box of the same name with the same details for each of them: its resolution, its
victory display and its own scenario-specific inputs. With none picked, the box says to add them in
the General tab.

## Empty is not zero

Leaving a number box blank means **"not recorded"**. It is not the same as 0.

This matters because when you lose in a typical scenario, a step that checks the Victory Display follows (and it might be 0). However when you fail a scenario that ends the campaign, there is no checking Victory Display step compared to when you win. In this case, you should leave it blank instead of typing 0. (If you use ArkhamCards, the UI will accordingly not even have Victory Display section.) This will preserve the dash (—) in the **Victory Points Highscore** widget.
