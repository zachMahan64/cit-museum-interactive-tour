import { useEffect, useRef } from 'react'
import { locationLabel, systems, type MuseumSystem } from '../data/systems'

export function Detail({ system, onClose }: { system: MuseumSystem; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const index = systems.indexOf(system)

  useEffect(() => {
    ref.current?.parentElement?.scrollTo({ top: 0 })
  }, [system])

  return (
    <article className="detail" ref={ref}>
      <div className="detail-meta">
        <span>
          {String(index + 1).padStart(2, '0')} / {systems.length} · {locationLabel(system)}
        </span>
        <button className="icon-button" onClick={onClose} aria-label="Close and show all systems">
          ×
        </button>
      </div>
      {system.tag && <p className="detail-tag">{system.tag}</p>}
      <h2>{system.title}</h2>
      {system.subtitle && <p className="detail-subtitle">{system.subtitle}</p>}
      {system.emulators && system.emulators.length > 0 && (
        <div className="emulators">
          <h3>Emulators</h3>
          <ul>
            {system.emulators.map((e) => (
              <li key={e.url}>
                <a href={e.url} target="_blank" rel="noreferrer">
                  {e.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="detail-body">
        {system.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  )
}

export function Index({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <nav className="index" aria-label="All systems">
      <h2>Systems</h2>
      <ol>
        {systems.map((s, i) => (
          <li key={s.id}>
            <button onClick={() => onSelect(s.id)}>
              <span className="index-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="index-title">{s.title}</span>
              <span className="index-loc">{locationLabel(s)}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
