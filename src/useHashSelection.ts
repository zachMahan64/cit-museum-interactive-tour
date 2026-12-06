import { useCallback, useEffect, useState } from 'react'
import { byId } from './data/systems'

const read = () => {
  const id = decodeURIComponent(window.location.hash.replace(/^#\/?/, ''))
  return byId.has(id) ? id : null
}

/** Selected system id, kept in the URL hash (#/nancy) so stops can be linked and back/forward works. */
export function useHashSelection() {
  const [id, setId] = useState<string | null>(read)

  useEffect(() => {
    const onHash = () => setId(read())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const select = useCallback((next: string | null) => {
    if (next === null) {
      history.pushState(null, '', window.location.pathname + window.location.search)
      setId(null)
    } else {
      window.location.hash = `/${next}`
    }
  }, [])

  return [id, select] as const
}
