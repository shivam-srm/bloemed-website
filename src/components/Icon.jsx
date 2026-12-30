import { iconPaths, therapyPaths } from './icon-paths'

export function Icon({ name, className = '' }) {
  return <svg className={`icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]} /></svg>
}

export function TherapyIcon({ name }) {
  return <svg className="therapy-icon" viewBox="0 0 48 48" stroke="currentColor" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={therapyPaths[name]} /></svg>
}
