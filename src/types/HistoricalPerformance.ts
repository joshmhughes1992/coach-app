export type HistoricalActivityCategory =
  | 'strength'
  | 'running'
  | 'conditioning'
  | 'mobility'
  | 'fitness-testing'
  | 'sport-practice'

export type ResultConfidence = 'exact' | 'estimated' | 'verified'

export type HistoricalDate =
  | { precision: 'exact'; value: string }
  | { precision: 'month'; value: string }
  | { precision: 'year'; value: string }

export type MetricComparison = 'higher' | 'lower' | 'qualitative'

export type HistoricalMetric = {
  kind: 'weight' | 'distance' | 'time' | 'reps' | 'score' | 'custom'
  subject: string
  value: number
  unit?: string
  comparison: MetricComparison
}

export type HistoricalEvidence = {
  sourceLabel: string
  note?: string
  verifiedAt?: string
}

export type HistoricalPerformance = {
  id: string
  category: HistoricalActivityCategory
  name: string
  metric: HistoricalMetric
  date: HistoricalDate
  confidence: ResultConfidence
  evidence?: HistoricalEvidence
  notes?: string
  createdAt: string
  updatedAt: string
}

export type PersonalRecordOrigin = 'manual' | 'derived'

export type PersonalRecord = {
  id: string
  category: HistoricalActivityCategory
  name: string
  metric: HistoricalMetric
  date: HistoricalDate
  confidence: ResultConfidence
  origin: PersonalRecordOrigin
  sourcePerformanceIds: string[]
  createdAt: string
  updatedAt: string
}
