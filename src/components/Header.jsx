import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { catalog } from '../site'
import { Action, AreaLinks, Logo, PageLink } from './Common'
import { Icon } from './Icon'
import { closeOnBackdrop } from '../lib/dialog'

export function CompanyLinks() { return <><PageLink slug="about">About Bloemed</PageLink><PageLink slug="management">Management</PageLink></> }
export function BusinessLinks() { return <><PageLink slug="domesticpharmaceuticals">Pharmaceuticals</PageLink><PageLink slug="domesticnutraceuticals">Nutraceuticals</PageLink></> }

function NavGroup({ id, title, active, open, onToggle, children }) {
  return <li className={active ? 'active' : undefined}><details className="nav-group" open={open}>
    <summary onClick={event => { event.preventDefault(); onToggle() }}>{title}<Icon name="down" /></summary>
    <div className={`dropdown ${id}`}>{children}</div>
  </details></li>
}

export default function Header({ slug }) {
  const [expanded, setExpanded] = useState(false)
  const [group, setGroup] = useState(null)
  const dialog = useRef(null)
  const navigation = useRef(null)
  const menu = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const closeMenu = () => { setExpanded(false); setGroup(null) }

  useEffect(() => {
    closeMenu()
    dialog.current?.close()
  }, [location.pathname, location.search])

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }
    const outside = event => {
      if (!navigation.current?.contains(event.target) && !menu.current?.contains(event.target)) closeMenu()
    }
    document.addEventListener('click', outside, options)
    document.addEventListener('focusin', outside, options)
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
      const active = navigation.current?.querySelector('details[open]')
      if (active) { setGroup(null); active.querySelector('summary').focus() }
      else if (menu.current?.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.current.focus() }
    }, options)
    matchMedia('(max-width: 1020px)').addEventListener('change', closeMenu, options)
    return () => controller.abort()
  }, [])

  const navGroup = (id, title, children, active) => <NavGroup id={id} title={title} active={active} open={group === id} onToggle={() => setGroup(value => value === id ? null : id)}>{children}</NavGroup>

  return <>
    <header><div className="wrap top"><Logo />
      <nav id="navigation" aria-label="Main" className={expanded ? 'expanded' : undefined} ref={navigation}><ul>
        <li className={slug === 'index' ? 'active' : undefined}><PageLink slug="index">Home</PageLink></li>
        {navGroup('company', 'About Us', <CompanyLinks />, ['about', 'management'].includes(slug))}
        {navGroup('business', 'Our Business', <BusinessLinks />, slug.startsWith('domestic'))}
        {navGroup('products', 'Products', <><Action slug="products" className="all">All products</Action><AreaLinks /></>, slug === 'products' || Object.hasOwn(catalog.categories, slug))}
        <li className={slug === 'careers' ? 'active' : undefined}><PageLink slug="careers">Careers</PageLink></li>
      </ul></nav>
      <div className="utilities">
        <button data-search="" type="button" className="plain search-button" aria-label="Search products" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}><Icon name="search" /></button>
        <PageLink slug="contact" className="button">Contact Us<Icon name="up" /></PageLink>
        <button type="button" className="plain mobile" aria-controls="navigation" aria-expanded={expanded} aria-label="Toggle navigation" ref={menu} onClick={() => { setExpanded(value => !value); setGroup(null) }} onKeyDown={event => {
          if (event.key === 'Tab' && !event.shiftKey && expanded) { event.preventDefault(); navigation.current.querySelector('a').focus() }
        }}><Icon name="menu" /><Icon name="close" /></button>
      </div>
    </div></header>
    <dialog aria-labelledby="find-title" ref={dialog} onClick={closeOnBackdrop}>
      <button type="button" aria-label="Close search" className="circle close" onClick={() => dialog.current.close()}><Icon name="close" /></button>
      <h2 id="find-title">Find a product</h2>
      <form action="products.html" role="search" onSubmit={event => {
        event.preventDefault()
        const query = new FormData(event.currentTarget).get('q')
        dialog.current.close()
        navigate('/products.html?' + new URLSearchParams({ q: query }))
      }}>
        <label className="field"><Icon name="search" /><input autoFocus type="search" name="q" placeholder="Brand or ingredient" aria-label="Product search" /></label>
        <button className="button">Search <Icon name="arrow" /></button>
      </form>
      <p>Browse by therapeutic area</p><div className="quick"><AreaLinks /></div>
    </dialog>
  </>
}
