/**
 * What is kept of a card's text once it is stripped. kohaku reads these back into fields of its own.
 */
const importantKeywords = ["Fast.", "Reward.", "Advanced.", "Researched.", "Starting."]
const actions = ["Fight", "Evade", "Investigate", "Parley"]

/**
 * The card text has an ability with this action: "<b>Fight.</b>", or "<b>Fight</b> ([combat])" since
 * Chapter 2. Text about the action ("when you perform a <b>Fight</b> action") is not one.
 */
function hasAction(text: string, action: string): boolean {
  return (
    new RegExp(`<b>[^<]*\\b${action}\\.[^<]*</b>`).test(text) ||
    new RegExp(`<b>${action}</b>\\s*[(.]`).test(text)
  )
}

/** A player card has an ability that costs an action: "[action] Spend 1 charge: …". */
function hasActionAbility(text: string): boolean {
  return /(?:^|\n)\s*\[action\]/.test(text)
}

/** With `abilities`, for the text of a player asset or event, whether it has an action ability too. */
export function extractKeywords(
  text: string | undefined,
  { abilities = false }: { abilities?: boolean } = {},
): string {
  if (!text) return ""
  const found = importantKeywords.filter(keyword => text.includes(keyword))
  for (const action of actions) {
    if (hasAction(text, action)) found.push(`<b>${action}.</b>`)
  }
  if (abilities && hasActionAbility(text)) found.push("[action]")
  // Akachi Onyele's deckbuilding asks for cards that use charges.
  const charges = text.match(/Uses \([^)]*\bcharges?\)/)
  if (charges) found.push(charges[0] + ".")
  // "Dreaming 3." is its own line, kept on a line of its own for kohaku to find.
  const dreaming = text.match(/(?:^|\n)(Dreaming \d+\.)/)
  if (dreaming) found.push("\n" + dreaming[1])
  return found.join(" ")
}
