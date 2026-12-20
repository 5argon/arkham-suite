/**
 * What is kept of a card's text once it is stripped. kohaku reads these back into fields of its own.
 */
const importantKeywords = ["Fast.", "Reward.", "Advanced.", "Researched.", "Starting."]

export function extractKeywords(text: string | undefined): string {
  if (!text) return ""
  const found = importantKeywords.filter(keyword => text.includes(keyword))
  // Akachi Onyele's deckbuilding asks for cards that use charges.
  const charges = text.match(/Uses \([^)]*\bcharges?\)/)
  if (charges) found.push(charges[0] + ".")
  // "Dreaming 3." is its own line, kept on a line of its own for kohaku to find.
  const dreaming = text.match(/(?:^|\n)(Dreaming \d+\.)/)
  if (dreaming) found.push("\n" + dreaming[1])
  return found.join(" ")
}
