import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { MemberHeader } from '../components/MemberHeader'
import { createRecordId } from '../lib/recordId'
import {
  formatHistoricalDate,
  readHistoricalPerformances,
  readPersonalRecords,
  saveHistoricalPerformances,
  savePersonalRecords,
  sortHistoricalPerformances,
} from '../lib/historicalPerformanceStorage'
import { derivePersonalRecords, mergePersonalRecords } from '../lib/personalRecords'
import type {
  HistoricalActivityCategory,
  HistoricalDate,
  HistoricalMetric,
  HistoricalPerformance,
  MetricComparison,
  PersonalRecord,
  ResultConfidence,
} from '../types/HistoricalPerformance'

const CATEGORY_OPTIONS: { value: HistoricalActivityCategory; label: string }[] = [
  { value: 'strength', label: 'Strength' },
  { value: 'running', label: 'Running' },
  { value: 'conditioning', label: 'Conditioning' },
  { value: 'mobility', label: 'Mobility' },
  { value: 'fitness-testing', label: 'Fitness testing' },
  { value: 'sport-practice', label: 'Sport practice' },
]

const METRIC_OPTIONS: { value: HistoricalMetric['kind']; label: string }[] = [
  { value: 'weight', label: 'Weight' },
  { value: 'distance', label: 'Distance' },
  { value: 'time', label: 'Time' },
  { value: 'reps', label: 'Repetitions' },
  { value: 'score', label: 'Score' },
  { value: 'custom', label: 'Custom result' },
]

type Draft = {
  category: HistoricalActivityCategory
  name: string
  metricKind: HistoricalMetric['kind']
  metricSubject: string
  metricValue: string
  metricUnit: string
  comparison: MetricComparison
  datePrecision: HistoricalDate['precision']
  date: string
  month: string
  year: string
  notes: string
  confidence: ResultConfidence
  evidenceSource: string
  evidenceNote: string
}

function todayAsInputDate() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

function currentMonthInputValue() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
}

function currentYearInputValue() {
  return String(new Date().getFullYear())
}

function emptyDraft(): Draft {
  return {
    category: 'strength',
    name: '',
    metricKind: 'weight',
    metricSubject: '',
    metricValue: '',
    metricUnit: '',
    comparison: 'higher',
    datePrecision: 'exact',
    date: todayAsInputDate(),
    month: currentMonthInputValue(),
    year: currentYearInputValue(),
    notes: '',
    confidence: 'exact',
    evidenceSource: '',
    evidenceNote: '',
  }
}

function draftFromPerformance(performance: HistoricalPerformance): Draft {
  return {
    category: performance.category,
    name: performance.name,
    metricKind: performance.metric.kind,
    metricSubject: performance.metric.subject,
    metricValue: String(performance.metric.value),
    metricUnit: performance.metric.unit ?? '',
    comparison: performance.metric.comparison,
    datePrecision: performance.date.precision,
    date: performance.date.precision === 'exact' ? performance.date.value : todayAsInputDate(),
    month: performance.date.precision === 'month' ? performance.date.value : currentMonthInputValue(),
    year: performance.date.precision === 'year' ? performance.date.value : currentYearInputValue(),
    notes: performance.notes ?? '',
    confidence: performance.confidence,
    evidenceSource: performance.evidence?.sourceLabel ?? '',
    evidenceNote: performance.evidence?.note ?? '',
  }
}

export function HistoricalPerformancePage() {
  const { email } = useAuth()
  const [initialState] = useState(() => {
    if (!email) return {
      performances: [] as HistoricalPerformance[],
      records: [] as PersonalRecord[],
      error: '',
    }
    try {
      const performances = readHistoricalPerformances(email)
      const savedRecords = readPersonalRecords(email)
      return {
        performances,
        records: mergePersonalRecords(derivePersonalRecords(performances), savedRecords),
        error: '',
      }
    } catch (caughtError) {
      return {
        performances: [] as HistoricalPerformance[],
        records: [] as PersonalRecord[],
        error: caughtError instanceof Error
          ? caughtError.message
          : 'Unable to load historical performance data.',
      }
    }
  })
  const [performances, setPerformances] = useState(initialState.performances)
  const [records, setRecords] = useState(initialState.records)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState(initialState.error)
  const [success, setSuccess] = useState('')

  function updateDraft<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [field]: value }))
    setError('')
    setSuccess('')
  }

  function resetForm() {
    setDraft(emptyDraft())
    setEditingId(null)
  }

  function persistDerivedRecords(updatedPerformances: HistoricalPerformance[]) {
    if (!email) return
    const savedRecords = readPersonalRecords(email)
    const updatedRecords = mergePersonalRecords(
      derivePersonalRecords(updatedPerformances),
      savedRecords,
    )
    savePersonalRecords(email, updatedRecords)
    setRecords(updatedRecords)
  }

  function markPerformanceAsRecord(performance: HistoricalPerformance) {
    if (!email) return
    const now = new Date().toISOString()
    const manualRecord: PersonalRecord = {
      id: createRecordId(),
      category: performance.category,
      name: performance.name,
      metric: performance.metric,
      date: performance.date,
      confidence: performance.confidence,
      origin: 'manual',
      sourcePerformanceIds: [performance.id],
      createdAt: now,
      updatedAt: now,
    }
    try {
      const updatedRecords = [
        ...records.filter((record) => !(
          record.origin === 'manual' &&
          record.category === manualRecord.category &&
          record.metric.subject.toLocaleLowerCase() === manualRecord.metric.subject.toLocaleLowerCase() &&
          record.metric.kind === manualRecord.metric.kind &&
          record.metric.unit === manualRecord.metric.unit
        )),
        manualRecord,
      ]
      savePersonalRecords(email, updatedRecords)
      setRecords(updatedRecords)
      setSuccess('Personal record marked.')
    } catch (caughtError) {
      setError(caughtError instanceof Error
        ? caughtError.message
        : 'Unable to save this personal record.')
    }
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!email) {
      setError('Sign in before saving historical performance.')
      return
    }
    if (!draft.name.trim()) {
      setError('Enter an activity name.')
      return
    }
    const metricValue = Number(draft.metricValue)
    if (
      draft.metricValue.trim() === '' ||
      !Number.isFinite(metricValue) ||
      metricValue < 0
    ) {
      setError('Enter a valid result value.')
      return
    }
    if (!draft.metricSubject.trim()) {
      setError('Enter the subject that was measured.')
      return
    }
    let historicalDate: HistoricalDate
    if (draft.datePrecision === 'exact') {
      if (!draft.date || draft.date > todayAsInputDate()) {
        setError('Choose a historical date that is not in the future.')
        return
      }
      historicalDate = { precision: 'exact', value: draft.date }
    } else if (draft.datePrecision === 'month') {
      if (!draft.month || draft.month > currentMonthInputValue()) {
        setError('Choose a historical month that is not in the future.')
        return
      }
      historicalDate = { precision: 'month', value: draft.month }
    } else {
      if (!draft.year || Number(draft.year) > new Date().getFullYear()) {
        setError('Choose a historical year that is not in the future.')
        return
      }
      if (!/^\d{4}$/.test(draft.year) || Number(draft.year) <= 0) {
        setError('Enter a valid four-digit year.')
        return
      }
      historicalDate = { precision: 'year', value: draft.year }
    }

    if (!historicalDate) {
      setError('Choose a valid historical date.')
      return
    }
    if (draft.confidence === 'verified' && !draft.evidenceSource.trim()) {
      setError('Add an evidence source for a verified result.')
      return
    }

    const now = new Date().toISOString()
    const existing = editingId
      ? performances.find((performance) => performance.id === editingId)
      : undefined
    const performance: HistoricalPerformance = {
      id: editingId ?? createRecordId(),
      category: draft.category,
      name: draft.name.trim(),
      metric: {
        kind: draft.metricKind,
        subject: draft.metricSubject.trim(),
        value: metricValue,
        ...(draft.metricUnit.trim() ? { unit: draft.metricUnit.trim() } : {}),
        comparison: draft.comparison,
      },
      date: historicalDate,
      confidence: draft.confidence,
      evidence: draft.evidenceSource.trim() || draft.evidenceNote.trim()
        ? {
          sourceLabel: draft.evidenceSource.trim() || 'Personal memory',
          ...(draft.evidenceNote.trim() ? { note: draft.evidenceNote.trim() } : {}),
          ...(draft.confidence === 'verified'
            ? { verifiedAt: existing?.evidence?.verifiedAt ?? now }
            : {}),
        }
        : existing?.evidence,
      notes: draft.notes.trim() || undefined,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }

    try {
      const updated = sortHistoricalPerformances([
        performance,
        ...performances.filter((item) => item.id !== performance.id),
      ])
      saveHistoricalPerformances(email, updated)
      setPerformances(updated)
      persistDerivedRecords(updated)
      resetForm()
      setSuccess(editingId ? 'Past activity updated.' : 'Past activity saved.')
    } catch (caughtError) {
      setError(caughtError instanceof Error
        ? caughtError.message
        : 'Unable to save this historical performance.')
    }
  }

  return (
    <main className="dashboard-page historical-performance-page">
      <MemberHeader />
      <section className="workouts-heading">
        <p className="flow-eyebrow">HISTORICAL PERFORMANCE</p>
        <h1>Past activity</h1>
        <p>Preserve achievements you remember.</p>
      </section>

      {initialState.error ? (
        <section className="dashboard-error" role="alert">
          <h2>We couldn’t load your historical performance</h2>
          <p>{initialState.error}</p>
          <Link className="button button--primary" to="/dashboard">Back to dashboard</Link>
        </section>
      ) : (
        <>
          <section className="workout-panel" aria-labelledby="historical-entry-title">
            <div className="workout-panel-heading">
              <div>
                <p className="dashboard-label">{editingId ? 'EDIT PERFORMANCE' : 'NEW PERFORMANCE'}</p>
                <h2 id="historical-entry-title">{editingId ? 'Edit past activity' : 'Add past activity'}</h2>
              </div>
            </div>
            <form className="workout-form" onSubmit={handleSave}>
              <label className="flow-field">
                <span>Activity category</span>
                <select
                  value={draft.category}
                  onChange={(event) => updateDraft('category', event.target.value as HistoricalActivityCategory)}
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <label className="flow-field">
                <span>Activity name</span>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(event) => updateDraft('name', event.target.value)}
                  placeholder="Back squat, 5K run, or fitness test"
                  required
                />
              </label>
              <div className="workout-fields-grid">
                <label className="flow-field">
                  <span>Result type</span>
                  <select
                    value={draft.metricKind}
                    onChange={(event) => updateDraft('metricKind', event.target.value as HistoricalMetric['kind'])}
                  >
                    {METRIC_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
                <label className="flow-field">
                  <span>Result</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={draft.metricValue}
                    onChange={(event) => updateDraft('metricValue', event.target.value)}
                    required
                  />
                </label>
                <label className="flow-field">
                  <span>Unit</span>
                  <input
                    type="text"
                    value={draft.metricUnit}
                    onChange={(event) => updateDraft('metricUnit', event.target.value)}
                    placeholder={draft.metricKind === 'time' ? 'seconds' : draft.metricKind === 'distance' ? 'km' : 'kg'}
                  />
                </label>
              </div>
              <label className="flow-field">
                <span>Measured subject</span>
                <input
                  type="text"
                  value={draft.metricSubject}
                  onChange={(event) => updateDraft('metricSubject', event.target.value)}
                  placeholder={draft.name || 'Name of the exercise or test'}
                  required
                />
              </label>
              <label className="flow-field">
                <span>Record comparison</span>
                <select
                  value={draft.comparison}
                  onChange={(event) => updateDraft('comparison', event.target.value as MetricComparison)}
                >
                  <option value="higher">Higher is better</option>
                  <option value="lower">Lower is better</option>
                  <option value="qualitative">Qualitative only</option>
                </select>
              </label>
              <fieldset className="effort-fieldset">
                <legend>Date precision</legend>
                <div className="effort-options historical-date-options">
                  {(['exact', 'month', 'year'] as const).map((precision) => (
                    <label
                      className={`effort-option${draft.datePrecision === precision ? ' is-selected' : ''}`}
                      key={precision}
                    >
                      <input
                        type="radio"
                        name="date-precision"
                        value={precision}
                        checked={draft.datePrecision === precision}
                        onChange={() => updateDraft('datePrecision', precision)}
                      />
                      <span className="effort-option-content">
                        <strong>{precision === 'exact' ? 'Exact date' : precision === 'month' ? 'Month only' : 'Year only'}</strong>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {draft.datePrecision === 'exact' && (
                <label className="flow-field workout-date-field">
                  <span>Exact date</span>
                  <input
                    type="date"
                    value={draft.date}
                    onChange={(event) => updateDraft('date', event.target.value)}
                    required
                  />
                </label>
              )}
              {draft.datePrecision === 'month' && (
                <label className="flow-field workout-date-field">
                  <span>Month</span>
                  <input
                    type="month"
                    value={draft.month}
                    onChange={(event) => updateDraft('month', event.target.value)}
                    required
                  />
                </label>
              )}
              {draft.datePrecision === 'year' && (
                <label className="flow-field workout-date-field">
                  <span>Year</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max={currentYearInputValue()}
                    step="1"
                    value={draft.year}
                    onChange={(event) => updateDraft('year', event.target.value)}
                    required
                  />
                </label>
              )}
              <fieldset className="effort-fieldset">
                <legend>Confidence</legend>
                <div className="effort-options historical-date-options">
                  {(['exact', 'estimated', 'verified'] as const).map((confidence) => (
                    <label
                      className={`effort-option${draft.confidence === confidence ? ' is-selected' : ''}`}
                      key={confidence}
                    >
                      <input
                        type="radio"
                        name="result-confidence"
                        value={confidence}
                        checked={draft.confidence === confidence}
                        onChange={() => updateDraft('confidence', confidence)}
                      />
                      <span className="effort-option-content">
                        <strong>{confidence === 'exact' ? 'Exact' : confidence === 'estimated' ? 'Estimated' : 'Verified'}</strong>
                        <small>
                          {confidence === 'exact'
                            ? 'The result is remembered precisely.'
                            : confidence === 'estimated'
                              ? 'The result is approximate.'
                              : 'The result has supporting evidence.'}
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {draft.confidence !== 'exact' && (
                <>
                  <label className="flow-field">
                    <span>Evidence source{draft.confidence === 'verified' ? ' (required)' : ' (optional)'}</span>
                    <input
                      type="text"
                      value={draft.evidenceSource}
                      onChange={(event) => updateDraft('evidenceSource', event.target.value)}
                      placeholder="Race result, training log, or memory"
                    />
                  </label>
                  <label className="flow-field">
                    <span>Evidence note (optional)</span>
                    <textarea
                      rows={2}
                      value={draft.evidenceNote}
                      onChange={(event) => updateDraft('evidenceNote', event.target.value)}
                      placeholder="Briefly describe the supporting evidence"
                    />
                  </label>
                </>
              )}
              <label className="flow-field">
                <span>Notes</span>
                <textarea
                  rows={3}
                  value={draft.notes}
                  onChange={(event) => updateDraft('notes', event.target.value)}
                  placeholder="Optional context"
                />
              </label>
              {error && <p className="flow-error" role="alert">{error}</p>}
              {success && <p className="flow-success" role="status">{success}</p>}
              <div className="historical-form-actions">
                {editingId && (
                  <button className="button button--secondary" type="button" onClick={resetForm}>Cancel</button>
                )}
                <button className="flow-submit" type="submit">
                  {editingId ? 'Save changes' : 'Add past activity'} <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          </section>

          <section className="workout-history" aria-labelledby="personal-records-title">
            <div className="workout-history-heading">
              <div>
                <p className="dashboard-label">PERSONAL RECORDS</p>
                <h2 id="personal-records-title">Current records</h2>
              </div>
              <span>{records.length} {records.length === 1 ? 'record' : 'records'}</span>
            </div>
            {records.length === 0 ? (
              <div className="workout-empty">Mark a result or save repeated compatible performances to establish records.</div>
            ) : (
              <div className="historical-performance-list">
                {records.map((record) => (
                  <article className="workout-session" key={record.id}>
                    <header className="workout-session-heading">
                      <div>
                        <p className="workout-session-label">
                          {record.origin === 'manual' ? 'Manual record' : 'Derived record'}
                        </p>
                        <h3>{record.name}</h3>
                        <time>{formatHistoricalDate(record.date)}</time>
                      </div>
                      <span>{record.confidence}</span>
                    </header>
                    <dl className="workout-history-metrics">
                      <div>
                        <dt>{record.metric.subject}</dt>
                        <dd>
                          {record.metric.value}
                          {record.metric.unit ? ` ${record.metric.unit}` : ''}
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="workout-history" aria-labelledby="historical-list-title">
            <div className="workout-history-heading">
              <div>
                <p className="dashboard-label">YOUR RESULTS</p>
                <h2 id="historical-list-title">Past performances</h2>
              </div>
              <span>{performances.length} {performances.length === 1 ? 'result' : 'results'}</span>
            </div>
            {performances.length === 0 ? (
              <div className="workout-empty">No past activity has been saved yet.</div>
            ) : (
              <div className="historical-performance-list">
                {performances.map((performance) => (
                  <article className="workout-session" key={performance.id}>
                    <header className="workout-session-heading">
                      <div>
                        <p className="workout-session-label">
                          {CATEGORY_OPTIONS.find((option) => option.value === performance.category)?.label}
                        </p>
                        <h3>{performance.name}</h3>
                        <time dateTime={performance.date.precision === 'exact' ? performance.date.value : undefined}>
                          {formatHistoricalDate(performance.date)}
                        </time>
                      </div>
                      <span>{performance.confidence}</span>
                    </header>
                    <dl className="workout-history-metrics">
                      <div>
                        <dt>{performance.metric.subject}</dt>
                        <dd>
                          {performance.metric.value}
                          {performance.metric.unit ? ` ${performance.metric.unit}` : ''}
                        </dd>
                      </div>
                    </dl>
                    {performance.notes && <p className="workout-history-notes">{performance.notes}</p>}
                    {performance.evidence && (
                      <p className="workout-history-notes">
                        <span>Evidence</span>
                        {performance.evidence.sourceLabel}
                        {performance.evidence.note ? ` — ${performance.evidence.note}` : ''}
                      </p>
                    )}
                    <div className="historical-record-actions">
                      <button
                        className="outline-action"
                        type="button"
                        onClick={() => markPerformanceAsRecord(performance)}
                      >
                        Mark as record
                      </button>
                      <button
                        className="outline-action"
                        type="button"
                        onClick={() => {
                          setEditingId(performance.id)
                          setDraft(draftFromPerformance(performance))
                          setError('')
                          setSuccess('')
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="remove-lift"
                        type="button"
                        onClick={() => {
                          if (!email) return
                          const updated = performances.filter((item) => item.id !== performance.id)
                          try {
                            saveHistoricalPerformances(email, updated)
                            setPerformances(sortHistoricalPerformances(updated))
                            persistDerivedRecords(updated)
                            if (editingId === performance.id) resetForm()
                            setSuccess('Past activity deleted.')
                          } catch (caughtError) {
                            setError(caughtError instanceof Error ? caughtError.message : 'Unable to delete this result.')
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}
