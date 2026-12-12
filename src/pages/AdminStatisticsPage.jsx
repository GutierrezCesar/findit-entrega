import { useEffect, useRef, useState } from 'react'
import Field from '../components/Field'
import Icon from '../components/Icon'
import AdminLayout from '../layouts/AdminLayout'
import { adminNavigation } from '../layouts/adminNavigation.js'
import { consultarEstadisticas } from '../features/estadisticas/estadisticas.js'
import '../features/estadisticas/estadisticas.css'

const metrics = [
  { id: 'perdidos', label: 'Perdidos', icon: 'search' },
  { id: 'encontrados', label: 'Encontrados', icon: 'pin' },
  { id: 'recuperados', label: 'Recuperados', icon: 'shield' },
]
const number = new Intl.NumberFormat('es-PE')
const calendar = new Intl.DateTimeFormat('es-PE', { month: 'long', timeZone: 'UTC' })
const months = Array.from({ length: 12 }, (_, index) => calendar.format(new Date(Date.UTC(2020, index, 1))))
const campusDate = new Intl.DateTimeFormat('en', { month: 'numeric', year: 'numeric', timeZone: 'America/Lima' })
const navigation = adminNavigation('estadisticas')

function currentPeriod() {
  const parts = campusDate.formatToParts(new Date())
  return {
    mes: Number(parts.find(({ type }) => type === 'month').value),
    anio: Number(parts.find(({ type }) => type === 'year').value),
  }
}

function periodLabel({ mes, anio }) {
  return `${months[mes - 1]} de ${anio || '1 a. C.'}`
}

function PeriodPicker({ period, onSelect }) {
  const picker = useRef(null)
  const trigger = useRef(null)
  function close() {
    picker.current.open = false
    trigger.current.focus()
  }
  function apply(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    onSelect({ mes: Number(values.get('mes')), anio: Number(values.get('anio')) })
    close()
  }
  return (
    <details className="stats-period" ref={picker} onKeyDown={(event) => {
      if (event.key === 'Escape' && picker.current.open) close()
    }}>
      <summary className="admin-button stats-period-trigger" ref={trigger} aria-label={`Periodo: ${periodLabel(period)}`}>
        <Icon name="calendar" size={18} /><span>{periodLabel(period)}</span>
        <Icon name="chevron" size={16} />
      </summary>
      <form className="admin-panel stats-period-fields" onSubmit={apply} key={periodLabel(period)}>
        <Field id="stats-month" name="mes" label="Mes" as="select" defaultValue={period.mes}>
          {months.map((month, index) => <option value={index + 1} key={month}>{month}</option>)}
        </Field>
        <Field id="stats-year" name="anio" label="Año" type="number" min="1" max="9999" step="1"
          defaultValue={period.anio} required />
        <button type="submit" className="admin-button admin-primary">Aplicar periodo</button>
      </form>
    </details>
  )
}

function MonthlyComparison({ actual, anterior }) {
  const periods = [actual, anterior]
  const max = Math.max(1, ...periods.flatMap((period) => metrics.map(({ id }) => period[id])))
  return (
    <section className="admin-panel stats-chart" aria-labelledby="stats-comparison">
      <h2 id="stats-comparison">Comparación mensual</h2>
      <ul className="stats-legend" aria-label="Periodos comparados">
        {periods.map((period, index) => <li key={periodLabel(period)}>
          <span aria-hidden="true" className={`stats-dot stats-series-${index}`} />{periodLabel(period)}
        </li>)}
      </ul>
      <div className="stats-comparison">
        {metrics.map(({ id, label }) => <div className="stats-comparison-row" key={id}>
          <h3>{label}</h3>
          {periods.map((period, index) => <div className="stats-bar-row" key={periodLabel(period)} role="img"
            aria-label={`${label}, ${periodLabel(period)}: ${number.format(period[id])}`}>
            <span className="stats-bar-track" aria-hidden="true">
              <span className={`stats-bar stats-series-${index}`} style={{ width: `${period[id] / max * 100}%` }} />
            </span>
            <span className="stats-value" aria-hidden="true">{number.format(period[id])}</span>
          </div>)}
        </div>)}
      </div>
    </section>
  )
}

function PublicationDistribution({ perdidos, encontrados }) {
  const total = perdidos + encontrados
  const share = total ? (perdidos / total) * 100 : 0
  return (
    <section className="admin-panel stats-chart" aria-labelledby="stats-distribution">
      <h2 id="stats-distribution">Distribución de publicaciones</h2>
      <div className="stats-distribution">
        <div className={`stats-ring${total ? '' : ' stats-ring-empty'}`} style={{ '--stats-share': `${share}%` }} aria-hidden="true">
          <div><strong>{number.format(total)}</strong><span>Publicaciones</span></div>
        </div>
        <dl className="stats-distribution-list">
          <div><dt><span aria-hidden="true" className="stats-dot stats-series-0" />Perdidos</dt><dd>{number.format(perdidos)}</dd></div>
          <div><dt><span aria-hidden="true" className="stats-dot stats-series-1" />Encontrados</dt><dd>{number.format(encontrados)}</dd></div>
        </dl>
      </div>
    </section>
  )
}

export default function AdminStatisticsPage({ actor, adaptador, onSignOut, sessionError }) {
  const [period, setPeriod] = useState(currentPeriod)
  const [retry, setRetry] = useState(0)
  const [response, setResponse] = useState(null)
  const heading = useRef(null)
  const current = response?.period === period && response?.retry === retry ? response : null
  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => {
    let active = true
    consultarEstadisticas(adaptador, actor, period).then(
      (data) => { if (active) setResponse({ period, retry, data }) },
      (error) => { if (active) setResponse({ period, retry, error }) },
    )
    return () => { active = false }
  }, [actor, adaptador, period, retry])

  const result = current?.data
  return (
    <AdminLayout navigation={navigation} onSignOut={onSignOut}>
      <div className="stats-page">
        <header className="admin-heading stats-heading">
          <div><h1 ref={heading} tabIndex={-1}>Estadísticas del campus</h1>
            <p>Actividad de objetos perdidos, encontrados y recuperados.</p></div>
          <PeriodPicker period={period} onSelect={setPeriod} />
        </header>
        {sessionError && <p className="admin-feedback admin-error" role="alert">{sessionError}</p>}
        <div className="stats-results" aria-busy={!current}>
          {!current && <p className="admin-panel stats-message" role="status">Cargando estadísticas…</p>}
          {current?.error && <div className="admin-panel stats-message">
            <p role="alert">{current.error.message}</p>
            <button type="button" className="admin-button" onClick={() => setRetry((value) => value + 1)}>Reintentar</button>
          </div>}
          {result && <>
            {result.actual.estado === 'sin_datos' && <p className="admin-panel stats-message" role="status">Sin datos para este periodo.</p>}
            <dl className="stats-metrics" aria-label={`Totales de ${periodLabel(result.actual)}`}>
              {metrics.map(({ id, icon, label }) => <div className="admin-panel stats-metric" key={id}>
                <dt><span className={`stats-metric-icon stats-${id}`}><Icon name={icon} /></span>{label}</dt>
                <dd>{number.format(result.actual[id])}</dd>
              </div>)}
            </dl>
            <div className="stats-charts">
              <MonthlyComparison {...result} />
              <PublicationDistribution {...result.actual} />
            </div>
          </>}
        </div>
      </div>
    </AdminLayout>
  )
}
