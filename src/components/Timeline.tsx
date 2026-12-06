import { useEffect, useRef } from 'react'
import { locationLabel, systems } from '../data/systems'

export function Timeline({
  selectedId,
  onSelect,
  open,
  onToggle,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
  open: boolean
  onToggle: () => void
}) {
  const index = systems.findIndex((s) => s.id === selectedId)
  const track = useRef<HTMLOListElement>(null)

  useEffect(() => {
    if (!open || index < 0) return
    const el = track.current?.children[index] as HTMLElement | undefined
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [index, open])

  const go = (i: number) => onSelect(systems[Math.max(0, Math.min(systems.length - 1, i))].id)

  return (
    <section className={`timeline${open ? '' : ' collapsed'}`} aria-label="Walkthrough">
      <div className="panel-bar">
        <button className="panel-title" onClick={onToggle} aria-expanded={open}>
          <span className="chevron">{open ? '▾' : '▴'}</span> Walkthrough
        </button>
        <div className="timeline-nav">
          <button onClick={() => go(index - 1)} disabled={index <= 0} aria-label="Previous stop">
            ←
          </button>
          <span className="timeline-count">
            {index >= 0 ? index + 1 : '–'} / {systems.length}
          </span>
          <button onClick={() => go(index + 1)} disabled={index >= systems.length - 1} aria-label="Next stop">
            →
          </button>
        </div>
      </div>
      {open && (
        <ol className="timeline-track" ref={track}>
          {systems.map((s, i) => {
            const loc = locationLabel(s)
            const newGroup = i === 0 || locationLabel(systems[i - 1]) !== loc
            return (
              <li key={s.id} className={`${s.id === selectedId ? 'current' : ''}${i < index ? ' visited' : ''}`}>
                <span className="timeline-group">{newGroup ? loc : ' '}</span>
                <button onClick={() => onSelect(s.id)} aria-current={s.id === selectedId ? 'step' : undefined}>
                  <span className="timeline-dot" />
                  <span className="timeline-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="timeline-title">{s.title}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
