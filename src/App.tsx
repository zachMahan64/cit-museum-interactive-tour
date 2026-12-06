import { lazy, Suspense, useEffect, useState } from 'react'
import { byId, systems } from './data/systems'
import { useHashSelection } from './useHashSelection'
import { Detail, Index } from './components/Detail'
import { Timeline } from './components/Timeline'

const MapView = lazy(() => import('./components/MapView'))

export default function App() {
  const [selectedId, select] = useHashSelection()
  const [mapOpen, setMapOpen] = useState(true)
  const [timelineOpen, setTimelineOpen] = useState(true)
  const selected = selectedId ? byId.get(selectedId) ?? null : null

  // Arrow keys step through the walkthrough.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      const i = systems.findIndex((s) => s.id === selectedId)
      const next = e.key === 'ArrowRight' ? i + 1 : i < 0 ? 0 : i - 1
      if (next >= 0 && next < systems.length) select(systems[next].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, select])

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          <button onClick={() => select(null)}>CIT Museum Interactive Tour</button>
        </h1>
      </header>
      <main className={`app-main${mapOpen ? '' : ' map-closed'}`}>
        <section className="map-panel" aria-label="3D map">
          <div className="panel-bar">
            <button className="panel-title" onClick={() => setMapOpen((o) => !o)} aria-expanded={mapOpen}>
              <span className="chevron">{mapOpen ? '▾' : '▸'}</span> Map
            </button>
          </div>
          {mapOpen && (
            <Suspense fallback={<div className="map-canvas map-loading">loading map…</div>}>
              <MapView selectedId={selectedId} onSelect={select} />
            </Suspense>
          )}
        </section>
        <section className="detail-panel">
          {selected ? <Detail system={selected} onClose={() => select(null)} /> : <Index onSelect={select} />}
        </section>
      </main>
      <Timeline selectedId={selectedId} onSelect={select} open={timelineOpen} onToggle={() => setTimelineOpen((o) => !o)} />
    </div>
  )
}
