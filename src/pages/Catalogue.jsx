import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { areas, assetHref, catalog, copy, name } from '../site'
import { Action, ContactStrip, Intro } from '../components/Common'
import { Icon, TherapyIcon } from '../components/Icon'
import { closeOnBackdrop } from '../lib/dialog'

const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '')
const records = catalog.products.map((product, index) => ({ ...product, id: index, search: normalize(product.name + ' ' + catalog.categories[product.slug] + ' ' + product.info.join(' ')) }))

function Product({ product, onPhoto, hidden }) {
  const { slug, name, img, alternate, info } = product
  return <details className="product" data-area={slug} hidden={hidden}>
    <summary>{img ? <img className="thumb" src={assetHref(img)} alt="" loading="lazy" decoding="async" /> : <TherapyIcon name={slug} />}<span>{name}</span><small>{catalog.categories[slug]}</small><Icon name="plus" /></summary>
    <div className="details">
      {img ? <div className="packs">{[img, alternate].filter(Boolean).map((src, i) => <a key={src} className="pack" href={assetHref(src)} aria-label={`Enlarge ${name} photo${alternate ? ' ' + (i + 1) : ''}`} onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onPhoto({ src: assetHref(src), title: name + (i ? ' alternate view' : '') })
      }}><img src={assetHref(src)} alt={name + (i ? ' alternate view' : '')} loading="lazy" /><Icon name="search" /></a>)}</div> : null}
      <div>{info.length ? <><h3>Formulation</h3><ul>{info.map((line, i) => <li key={i}>{line}</li>)}</ul></> : <p>Contact Bloemed for the current formulation and pack information.</p>}<Link className="text-link" to={'/contact.html?product=' + encodeURIComponent(name)}>Enquire about {name} <Icon name="arrow" /></Link></div>
    </div>
  </details>
}

function PhotoViewer({ photo, onClose }) {
  const dialog = useRef(null)
  const frame = useRef(null)
  const [zoomed, setZoomed] = useState(false)
  useEffect(() => {
    setZoomed(false)
    if (photo) dialog.current.showModal()
    else dialog.current.close()
  }, [photo])
  useEffect(() => {
    const element = frame.current
    element.scrollTo((element.scrollWidth - element.clientWidth) / 2, (element.scrollHeight - element.clientHeight) / 2)
  }, [zoomed, photo])
  return <dialog className="pack-view" aria-labelledby="pack-title" ref={dialog} onClose={onClose} onClick={closeOnBackdrop}>
    <button type="button" className="circle close" aria-label="Close photo" onClick={() => dialog.current.close()}><Icon name="close" /></button>
    <h2 id="pack-title">{photo?.title}</h2>
    <div className={`pack-frame${zoomed ? ' zoomed' : ''}`} tabIndex="0" role="region" aria-label="Product photo" ref={frame}><img src={photo?.src} alt={photo?.title || ''} onClick={() => setZoomed(value => !value)} /></div>
    <button type="button" className="text-link pack-zoom" onClick={() => setZoomed(value => !value)}><Icon name="search" /><span>{zoomed ? 'Zoom out' : 'Zoom in'}</span></button>
  </dialog>
}

export default function Catalogue({ category }) {
  const [params, setParams] = useSearchParams()
  // Start with the prerendered catalogue so query URLs hydrate without replacing the page.
  const [hydrated, setHydrated] = useState(false)
  const [photo, setPhoto] = useState(null)
  const input = useRef(null)
  useEffect(() => setHydrated(true), [])
  const query = hydrated ? params.get('q') || '' : ''
  const areaParam = hydrated ? params.get('area') || '' : ''
  const area = Object.hasOwn(catalog.categories, areaParam) ? areaParam : ''
  const search = normalize(query)
  const items = records.filter(product => !category || product.slug === category)
  const matches = product => product.search.includes(search) && (!area || category || product.slug === area)
  const count = items.filter(matches).length
  const title = category ? catalog.categories[category] : 'Our products'

  function update(key, value) {
    setParams(previous => {
      const next = new URLSearchParams(previous)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true, preventScrollReset: true })
  }

  return <><section className="wrap block catalogue">
    {category ? <><Action slug="products" className="text-link back">All products</Action><Intro label="Therapeutic area" title={title} /></> : <Intro label={name} title={title} description={copy.portfolio} />}
    <div className="filters"><label className="field"><Icon name="search" /><input ref={input} type="search" aria-label="Search by brand or ingredient" placeholder="Brand or ingredient" value={query} onChange={event => update('q', event.target.value)} /></label>
      {!category ? <select aria-label="Therapeutic area" value={area} onChange={event => update('area', event.target.value)}><option value="">All therapeutic areas</option>{areas.map(([slug, label]) => <option value={slug} key={slug}>{label}</option>)}</select> : null}
      <button type="button" className="plain reset" hidden={!query && !(!category && area)} onClick={() => { setParams({}, { replace: true, preventScrollReset: true }); input.current.focus() }}>Clear filters</button>
    </div>
    <p className="count" role="status">{count} {count === 1 ? 'entry' : 'entries'}</p>
    <div className="empty" hidden={count > 0}><h2>No matching products</h2><p>Try a shorter name or check the spelling.</p><Action slug="products" className="text-link">Browse all products</Action></div>
    <div className="listing">{items.map(product => <Product key={product.id} product={product} hidden={!matches(product)} onPhoto={setPhoto} />)}</div>
    <PhotoViewer photo={photo} onClose={() => setPhoto(null)} />
    <p className="note">Confirm product details with Bloemed Pharmaceuticals. Consult a qualified healthcare professional for medical advice.</p>
  </section><ContactStrip /></>
}

