import type {
  HistoricalPerformance,
  PersonalRecord,
} from '../types/HistoricalPerformance'

function normalized(value: string) {
  return value.trim().toLocaleLowerCase()
}

export function getRecordKey(performance: HistoricalPerformance): string {
  const unit = performance.metric.unit?.trim().toLocaleLowerCase() ?? ''
  return [
    performance.category,
    performance.metric.kind,
    normalized(performance.metric.subject),
    unit,
    performance.metric.comparison,
  ].join('|')
}

export function derivePersonalRecords(
  performances: HistoricalPerformance[],
): PersonalRecord[] {
  const grouped = new Map<string, HistoricalPerformance[]>()

  for (const performance of performances) {
    if (performance.metric.comparison === 'qualitative') continue
    if (performance.metric.kind !== 'custom' && performance.metric.value < 0) continue
    const key = getRecordKey(performance)
    grouped.set(key, [...(grouped.get(key) ?? []), performance])
  }

  const now = new Date().toISOString()
  return [...grouped.values()].flatMap((matches) => {
    const comparison = matches[0].metric.comparison
    const best = matches.reduce((current, candidate) => (
      comparison === 'lower'
        ? candidate.metric.value < current.metric.value ? candidate : current
        : candidate.metric.value > current.metric.value ? candidate : current
    ))
    const sourcePerformanceIds = matches
      .filter((performance) => (
        comparison === 'lower'
          ? performance.metric.value === best.metric.value
          : performance.metric.value === best.metric.value
      ))
      .map((performance) => performance.id)

    return [{
      id: `derived:${getRecordKey(best)}`,
      category: best.category,
      name: best.name,
      metric: best.metric,
      date: best.date,
      confidence: best.confidence,
      origin: 'derived',
      sourcePerformanceIds,
      createdAt: now,
      updatedAt: now,
    }]
  })
}

export function mergePersonalRecords(
  derived: PersonalRecord[],
  saved: PersonalRecord[],
): PersonalRecord[] {
  const manual = saved.filter((record) => record.origin === 'manual')
  const manualKeys = new Set(manual.map((record) => (
    `${record.category}|${record.metric.kind}|${normalized(record.metric.subject)}|${record.metric.unit ?? ''}|${record.metric.comparison}`
  )))
  const savedDerived = saved.filter((record) => record.origin === 'derived')

  return [
    ...manual,
    ...derived.filter((record) => {
      const key = `${record.category}|${record.metric.kind}|${normalized(record.metric.subject)}|${record.metric.unit ?? ''}|${record.metric.comparison}`
      return !manualKeys.has(key)
    }).map((record) => {
      const key = `${record.category}|${record.metric.kind}|${normalized(record.metric.subject)}|${record.metric.unit ?? ''}|${record.metric.comparison}`
      const existing = savedDerived.find((candidate) => (
        `${candidate.category}|${candidate.metric.kind}|${normalized(candidate.metric.subject)}|${candidate.metric.unit ?? ''}|${candidate.metric.comparison}` === key
      ))
      return existing
        ? {
          ...record,
          id: existing.id,
          createdAt: existing.createdAt,
        }
        : record
    }),
  ]
}
