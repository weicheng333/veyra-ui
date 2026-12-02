export const weights = Object.freeze({
  function: .30, structure: .20, interaction: .15, platform: .15,
  completeness: .08, trust: .07, stability: .05,
})

const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' })
const aliases = {
  playback: ['player', 'playing'], playlist: ['playlists'], queue: ['upcoming', 'reorder'],
  assets: ['portfolio', 'holdings'], quotes: ['market', 'prices'], transactions: ['trades', 'ledger'],
  '播放': ['播放器', 'playback'], '歌单': ['playlist'], '队列': ['queue'],
  '资产': ['portfolio'], '行情': ['quotes'], '交易': ['transactions'],
}
const synonyms = word => Object.hasOwn(aliases,word) ? aliases[word] : []

export function words(value) {
  return [...new Set([...segmenter.segment(String(value ?? '').normalize('NFKC').toLowerCase())]
    .filter(row => row.isWordLike).map(row => row.segment))]
}

export function queries(request, context) {
  const task = words(request.task)
  const terms = words([request.task, context.role, ...(context.features ?? [])].join(' '))
  const domain = request.domain ?? context.domain
  const exact = { ...request, ...(domain ? { domain } : {}), stage: 'exact', terms, taskTerms: task }
  // Replace a task term by its closest alias, or drop page/feature terms.
  // Adding every synonym to a provider's conjunctive query would narrow it.
  const expanded = [...new Set(task.flatMap(term => {
    const [alias] = synonyms(term)
    return alias ? words(alias) : [term]
  }))]
  const { visual, ...withoutVisual } = exact
  return [exact, { ...withoutVisual, stage: 'expanded', terms: expanded.slice(0, Math.max(1, task.length - 1)) }]
}

const proportion = (needles, haystack) => needles.length
  ? needles.filter(token => haystack.has(token)).length / needles.length : 0

export function rankCandidate(candidate, query, context) {
  const platforms = candidate.platforms ?? [candidate.platform]
  if (!platforms.includes(query.platform)) return null
  if ((context.constraints ?? []).some(constraint => !candidate.constraints?.includes(constraint))) return null

  const task = candidate.title + ' ' + (candidate.description ?? '') + ' ' + (candidate.path ?? '')
  const haystack = new Set(words(task + ' ' + (candidate.tags ?? []).join(' ')))
  const exact = proportion(query.taskTerms, haystack)
  const expanded = proportion(query.taskTerms.filter(term =>
    synonyms(term).some(alias => words(alias).every(part => haystack.has(part)))), new Set(query.taskTerms))
  const functional = Math.min(1, exact + (query.stage === 'expanded' ? .65 * expanded : 0))
  if (!functional) return null
  const structure = new Set(words((candidate.structure ?? []).join(' ')))
  const interaction = new Set(words((candidate.interactions ?? []).join(' ')))
  const dimensions = {
    function: functional,
    structure: proportion(words(context.role || query.pageId), structure),
    interaction: proportion(words(query.flow ?? context.flow ?? query.task), interaction),
    platform: 1,
    completeness: [candidate.title, candidate.description, candidate.url, candidate.provenance ?? candidate.license]
      .filter(Boolean).length / 4,
    trust: candidate.license || candidate.provenance ? 1 : .5,
    stability: candidate.version || candidate.sourceRevision ? 1 : 0,
  }
  const score = Object.entries(weights).reduce((sum, [key, weight]) => sum + dimensions[key] * weight, 0)
  return { dimensions, score: Number(score.toFixed(6)), exact, evidence: Boolean(candidate.provenance || candidate.path) }
}
