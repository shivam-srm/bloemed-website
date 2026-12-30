import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { areas, copy, name, pageHref } from '../site'
import { Icon, TherapyIcon } from './Icon'
import Molecule from './Molecule'

export function PageLink({ slug, className = '', children, ...props }) {
  return <Link className={className} to={pageHref(slug)} {...props}>{children}</Link>
}

export function Action({ slug, className = 'button', children }) {
  return <PageLink slug={slug} className={className}>{children}<Icon name="arrow" /></PageLink>
}

export function Kicker({ children }) { return <p className="kicker">{children}</p> }

export function Logo() {
  return <PageLink slug="index" className="brand" aria-label={`${name} home`}><img src="/assets/bloemed-wordmark.webp" alt="Bloemed Pharmaceuticals Private Limited" width="1866" height="843" /><Molecule /></PageLink>
}

export function MotionButton() {
  return <button type="button" className="circle motion-toggle" hidden><Icon name="pause" /><Icon name="play" /><span /></button>
}

export function AreaLinks() {
  return areas.map(([slug, label]) => <PageLink key={slug} slug={slug}>{label}</PageLink>)
}

export function Photo({ type }) {
  return <div className={`photo ${type}`} aria-hidden="true"><img alt="" loading="lazy" src={`/assets/${type === 'capsule' ? 'capsule' : 'research-nutrition'}.png`} /></div>
}

export function Controls({ type, label, onMove }) {
  return <div className="arrows">{[-1, 1].map(direction => <button key={direction} type="button" className={`circle${direction < 0 ? ' prev' : ''}`} {...{[`data-${type}`]: direction}} aria-label={`${direction < 0 ? 'Previous' : 'Next'} ${label}`} onClick={() => onMove(direction)}><Icon name="arrow" /></button>)}</div>
}

export function AreaSection() {
  const rail = useRef(null)
  function move(direction) {
    const element = rail.current
    const end = element.scrollWidth - element.clientWidth
    const step = element.children[1].offsetLeft - element.children[0].offsetLeft
    const count = Math.max(1, Math.floor((element.clientWidth + 20) / step))
    if (direction > 0 && element.scrollLeft >= end - 2) element.scrollTo(0, 0)
    else if (direction < 0 && element.scrollLeft <= 2) element.scrollTo(end, 0)
    else element.scrollBy(direction * count * step, 0)
  }
  return <section className="wrap block therapies" id="therapies">
    <div className="between"><div><Kicker>Product portfolio</Kicker><h2>Therapeutic areas</h2></div>
      <div className="rail-tools"><Action slug="products" className="text-link">View all products</Action><Controls type="rail" label="therapeutic areas" onMove={move} /></div></div>
    <div className="rail" ref={rail}>{areas.map(([slug, label]) => <PageLink key={slug} className="area" slug={slug}><TherapyIcon name={slug} /><h3>{label}</h3><Icon name="up" /></PageLink>)}</div>
  </section>
}

export function ContactStrip() {
  return <section className="band"><div className="wrap between"><h2>Please Feel Free To Contact Us</h2><Action slug="contact">Get in touch</Action></div></section>
}

export function Leadership() {
  return <section className="wrap block split"><img className="portrait" loading="lazy" src="/image/team-2.jpg" alt="Rajeev Srivastava" />
    <div><Kicker>Management</Kicker><h2>Rajeev Srivastava</h2><h3>Founder, CEO &amp; Chief Marketing Officer</h3><p>{copy.leader[0]}</p><Action slug="management" className="text-link">Read More</Action></div>
  </section>
}

export function Intro({ label, title, description }) {
  return <div className="intro"><Kicker>{label}</Kicker><h1>{title}</h1>{description ? <p className="lead">{description}</p> : null}</div>
}

export function Feature({ label, title, description, photo, children }) {
  return <section className="tint"><div className="wrap split block"><div><Intro label={label} title={title} description={description} />{children}</div><Photo type={photo} /></div></section>
}

export function Prose({ paragraphs }) {
  return <section className="wrap block prose">{paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</section>
}

export function Disclosures({ items }) {
  return <div className="read-more">{items.map(([title, body]) => <details key={title}><summary>{title}<Icon name="plus" /></summary><p>{body}</p></details>)}</div>
}

export function Email() { return <a href="mailto:info@bloemed.com">info@bloemed.com</a> }
export function Phone() { return <a href="tel:+917985656616">+91 7985656616</a> }
