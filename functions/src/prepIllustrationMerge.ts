const prepImageLine = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/

/** Add the board image and reading guide from a seeded explanation to a live
 * explanation without replacing existing prose. Conflicting hand-authored
 * board sections fail closed for manual reconciliation.
 */
export function mergeSeededIllustration(liveExplanation: string, seededExplanation: string): string {
  const imageLine = seededExplanation.split('\n').find((line) => prepImageLine.test(line.trimEnd()))
  const boardHeading = '### Reading the board'
  const boardStart = seededExplanation.indexOf(boardHeading)
  if (!imageLine || boardStart < 0) {
    throw new Error('Seed explanation must include a standalone illustration and Reading the board section.')
  }
  if (!liveExplanation.trim()) return seededExplanation
  const boardSection = seededExplanation.slice(boardStart).trim()
  let merged = liveExplanation || ''

  if (!merged.split('\n').some((line) => line.trimEnd() === imageLine.trimEnd())) {
    const heading = /^(#{1,6} .+)$/m.exec(merged)
    if (heading && heading.index !== undefined) {
      const insertionAt = heading.index + heading[0].length
      const before = merged.slice(0, insertionAt).replace(/\n+$/, '')
      const after = merged.slice(insertionAt).replace(/^\n+/, '')
      merged = `${before}\n\n${imageLine}${after ? `\n\n${after}` : ''}`
    } else {
      merged = `${imageLine}${merged ? `\n\n${merged}` : ''}`
    }
  }

  const existingBoardStart = merged.indexOf(boardHeading)
  if (existingBoardStart >= 0) {
    const existingBoard = merged.slice(existingBoardStart).trim()
    if (!existingBoard.startsWith(boardSection)) {
      throw new Error('Live explanation already contains a different Reading the board section; refusing to overwrite it.')
    }
    return merged
  }

  return `${merged.trimEnd()}\n\n${boardSection}\n`
}
