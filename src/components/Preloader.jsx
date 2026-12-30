import { useEffect, useRef, useState } from 'react'
import Molecule from './Molecule'

export default function Preloader() {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [finished, setFinished] = useState(false)
  const loader = useRef(null)
  useEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0]
    const internal = document.referrer && new URL(document.referrer).origin === location.origin
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let paused = false
    try { paused = localStorage.getItem('bloemed-motion') === 'off' } catch { /* Storage may be disabled. */ }
    if (paused || reduced.matches || location.hash || internal || navigation?.type === 'back_forward') {
      setFinished(true)
      return
    }
    setVisible(true)
    const controller = new AbortController()
    const options = { signal: controller.signal, once: true, passive: true }
    const timers = []
    let dismissed = false
    const start = performance.now()
    function dismiss() {
      if (dismissed || controller.signal.aborted) return
      dismissed = true
      setLeaving(true)
      timers.push(setTimeout(() => setFinished(true), 260))
    }
    timers.push(setTimeout(dismiss, 1650))
    for (const event of ['keydown', 'pointerdown', 'wheel']) window.addEventListener(event, dismiss, options)
    reduced.addEventListener('change', dismiss, options)
    window.addEventListener('pagehide', dismiss, options)
    Promise.allSettled([...document.querySelectorAll('.preloader img, .hero-art')].map(img => img.decode())).then(() => {
      if (!controller.signal.aborted) timers.push(setTimeout(dismiss, Math.max(0, 850 - (performance.now() - start))))
    })
    return () => { controller.abort(); timers.forEach(clearTimeout) }
  }, [])

  if (finished) return null
  return <div className={`preloader${leaving ? ' leaving' : ''}`} aria-hidden="true" hidden={!visible} ref={loader}>
    <div className="loader-mark"><img src="/assets/bloemed-wordmark.webp" alt="" width="1866" height="843" /><Molecule /></div>
    <svg className="loader-trace" viewBox="0 0 240 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><defs><path id="heartbeat" pathLength="1" d="M2 23H82L92 15 101 27 112 3 123 41 134 16 142 23H238" /></defs><use href="#heartbeat" opacity=".13" /><use href="#heartbeat" className="trace-line" /></svg>
  </div>
}
