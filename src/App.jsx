import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { canonicalPath, catalog, metadata, pageSlug } from './site'
import Header from './components/Header'
import Footer from './components/Footer'
import Preloader from './components/Preloader'
import { PageLink } from './components/Common'
import Home from './pages/Home'
import { About, Management, Nutraceuticals, Pharmaceuticals } from './pages/Company'
import Catalogue from './pages/Catalogue'
import Contact from './pages/Contact'
import Careers from './pages/Careers'
import { initializeMotion } from './lib/motion'

function Content({ slug }) {
  switch (slug) {
    case 'index': return <Home />
    case 'about': return <About />
    case 'management': return <Management />
    case 'domesticpharmaceuticals': return <Pharmaceuticals />
    case 'domesticnutraceuticals': return <Nutraceuticals />
    case 'contact': return <Contact />
    case 'careers': return <Careers />
    case 'products': return <Catalogue />
    default: return Object.hasOwn(catalog.categories, slug) ? <Catalogue category={slug} /> : null
  }
}

function PageEffects({ slug }) {
  const { pathname, hash } = useLocation()
  useEffect(() => initializeMotion(), [pathname])
  useEffect(() => {
    const page = metadata[slug]
    document.title = page.title
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      document.querySelector(selector)?.setAttribute('content', page.description)
    }
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) document.querySelector(selector)?.setAttribute('content', page.title)
    const origin = document.querySelector('link[rel="canonical"]')?.href || location.origin
    const canonical = new URL(canonicalPath(slug), new URL(origin).origin + '/').href
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical)
  }, [slug])
  useEffect(() => {
    if (hash) {
      let id
      try { id = decodeURIComponent(hash.slice(1)) } catch { id = hash.slice(1) }
      document.getElementById(id)?.scrollIntoView()
    } else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const location = useLocation()
  const slug = pageSlug(location.pathname)
  if (slug === '404') return <><PageEffects slug={slug} /><main className="wrap block"><p className="kicker">Bloemed Pharmaceuticals</p><h1>Page not found</h1><p>We could not find the page you requested.</p><div className="actions"><PageLink slug="index" className="button">Home</PageLink><PageLink slug="products" className="button outline">Browse products</PageLink></div></main></>
  return <>
    <Preloader /><a className="skip" href="#content">Skip to content</a><Header slug={slug} />
    <main id="content"><Content slug={slug} key={slug} /></main><Footer /><PageEffects slug={slug} />
  </>
}
