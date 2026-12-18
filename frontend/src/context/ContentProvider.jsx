import { createContext, useContext, useEffect, useState } from 'react'
import { staticContent } from '../data'
import { getAllContent, hasBackend } from '../services/api'

const ContentContext = createContext(null)

// Renders straight away with the bundled content, then swaps in backend content when it arrives.
// Components never know where their data came from.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(staticContent)
  const [status, setStatus] = useState(hasBackend ? 'loading' : 'ready')

  useEffect(() => {
    if (!hasBackend) return
    const controller = new AbortController()
    getAllContent(controller.signal)
      .then((data) => {
        setContent(data)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
    return () => controller.abort()
  }, [])

  return <ContentContext.Provider value={{ content, status }}>{children}</ContentContext.Provider>
}

/** useContent('services') -> services array; useContent() -> everything. */
export function useContent(resource) {
  const ctx = useContext(ContentContext)
  if (!ctx) throw new Error('useContent must be used inside <ContentProvider>')
  return resource ? ctx.content[resource] : ctx.content
}
