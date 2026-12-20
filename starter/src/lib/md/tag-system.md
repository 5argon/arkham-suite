This is an experimental project to assign each card in the game with several "tags" in an attempt to tame the expressive nature of the English language into something more rigid that you can query more equally, at the cost of having to remember each tag's name. I do have to design a good grouping and hierarchy of tags so it is easier to recall the name.

Each tag is a fixed string that refers to something within the card text. You can expect cards that do similar things to have the same tag assigned.

Tags are completely unordered, and most of the time cannot imply the structure or logic of the text box. (Before it came to this point, I tried modelling each card's text as a complete "abstract syntax tree" (AST) and that quickly got out of hand!) You had better think of them as merely "there's this thing somewhere in the effect".

# Base Tags

Each card is explicitly tagged with these. They are organized by:

- **Category**: Each tag is in one category for sure. The category is a regular, readable name like "Costs and resources".
- **Prefix**: The tag's name might be long because tags are prefixed the same if they are going to do similar things. For example, there are several tags that have the `cost-` prefix, and the more specific `cost-action-` still has several tags with it.

# Compound Tags

Compound Tags are interpreted and opinionated tags. They **cannot be explicitly tagged** on any card. Instead, each one will have a list of Base Tags that belong to it. A card with **any** of the listed Base Tags will automatically get tagged with the Compound Tag. And so you need to learn about what each Compound Tag is made of to make full use of it. (And also get to know all those Base Tags as well.) The convention is that these tags start with `c-`.

This could be simply a big group of similar tags that no longer cares about particulars but is still a little bit smarter than a regular search. For example, `c-draw` gets cards that draw to your or your friend's hand, but not the more unexpected drawing from the encounter deck. `c-ally-support` gets any cards that do something with Ally trait cards or Ally slot cards.

# Parameters

To prevent an explosion of unique tags, they might have parameters. For example, there is no tag exactly about giving +2 combat. Rather, the "2" would be a parameter, while I might be content with sanctioning "combat" as part of the tag instead of making it a parameter. Therefore, unfortunately, you need to know whether a specific tag supports parameters or not. If it does, you must know the name of each parameter, and the valid values that could be used as a parameter.

# Not tagging

- Weaknesses: To tag negative effects, it often needs to spawn fresh tags that rarely get used elsewhere. Unless we are tagging campaign cards, I don't see the appeal of tagging weaknesses.
- Anything outside the text box: class, cost, level, skill icons, slots, health and sanity.

# Details

- A customizable card has the tags of all its upgrades.
- The tags of Bonded cards are also put on a card that could put them into play, as if that card were the Bonded card itself.
- Tags are maintained for the printed text of the card and the latest taboo version of that card separately.