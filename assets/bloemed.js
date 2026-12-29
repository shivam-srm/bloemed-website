'use strict'

const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const menu = one('.mobile')
const nav = one('#navigation')
const groups = all('.nav-group')
const dialog = one('dialog[aria-labelledby="find-title"]')
function collapse(except) {
  for (const group of groups) if (group !== except) group.open = false
}
function setMenu(open) {
  nav.classList.toggle('expanded', open)
  menu.setAttribute('aria-expanded', String(open))
  if (!open) collapse()
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('expanded')))
for (const group of groups) {
  group.addEventListener('toggle', () => { if (group.open) collapse(group) })
}
for (const event of ['click', 'focusin']) {
  document.addEventListener(event, e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false)
  })
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || one('dialog[open]')) return
  const active = groups.find(group => group.open)
  if (active) {
    collapse()
    active.querySelector('summary').focus()
  } else if (nav.classList.contains('expanded')) {
    setMenu(false)
    menu.focus()
  }
})
menu.addEventListener('keydown', e => {
  if (e.key === 'Tab' && !e.shiftKey && nav.classList.contains('expanded')) {
    e.preventDefault()
    nav.querySelector('a').focus()
  }
})
matchMedia('(max-width: 1020px)').addEventListener('change', () => setMenu(false))
one('[data-search]').addEventListener('click', () => dialog.showModal())
for (const popup of all('dialog')) {
  popup.querySelector('.close').addEventListener('click', () => popup.close())
  popup.addEventListener('click', e => {
    if (e.target !== popup) return
    const box = popup.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) popup.close()
  })
}

const slides = all('.slide')
let index = 0
for (const btn of all('[data-slide]')) {
  btn.addEventListener('click', () => {
    index = (index + Number(btn.dataset.slide) + slides.length) % slides.length
    slides.forEach((slide,i) => { slide.hidden = i !== index })
    one('.progress b').textContent = String(index + 1).padStart(2, '0')
    one('.progress i').style.setProperty('--position', (index * 100) + '%')
  })
}
const rail = one('.rail')
for (const btn of all('[data-rail]')) {
  btn.addEventListener('click', () => {
    const direction = Number(btn.dataset.rail)
    const end = rail.scrollWidth - rail.clientWidth
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft
    const count = Math.max(1, Math.floor((rail.clientWidth + 20) / step))
    const start = rail.scrollLeft
    if (direction > 0 && start >= end - 2) rail.scrollTo(0,0)
    else if (direction < 0 && start <= 2) rail.scrollTo(end,0)
    else rail.scrollBy(direction * count * step, 0)
  })
}
const params = new URLSearchParams(location.search)
if (one('.catalogue')) {
  const viewer = one('.pack-view')
  const frame = viewer.querySelector('.pack-frame')
  function zoom(on) {
    frame.classList.toggle('zoomed',on)
    viewer.querySelector('.pack-zoom span').textContent = on ? 'Zoom out' : 'Zoom in'
    frame.scrollTo((frame.scrollWidth-frame.clientWidth)/2,(frame.scrollHeight-frame.clientHeight)/2)
  }
  for (const target of [frame.querySelector('img'), viewer.querySelector('.pack-zoom')]) {
    target.addEventListener('click', () => zoom(!frame.classList.contains('zoomed')))
  }
  one('.listing').addEventListener('click', event => {
    const link = event.target.closest('.pack')
    if (!link || !viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    viewer.querySelector('h2').textContent = link.querySelector('img').alt
    viewer.querySelector('img').src = link.href
    viewer.showModal()
    zoom(false)
  })
  const search = one('.filters input')
  const area = one('.filters select')
  const reset = one('.reset')
  const normalize = str => str.toLowerCase().replace(/[^a-z0-9]/g, '')
  const rows = all('.product').map(row => ({
    row,
    text: normalize(row.querySelector('summary').textContent + ' ' + (row.querySelector('ul')?.textContent || ''))
  }))
  search.value = params.get('q') || ''
  if (area && params.get('area')) area.value = params.get('area')
  function filter() {
    const query = normalize(search.value)
    let count = 0
    for (const {row,text} of rows) {
      row.hidden = !text.includes(query) || Boolean(area?.value && area.value !== row.dataset.area)
      if (!row.hidden) count++
    }
    one('.count').textContent = count + (count === 1 ? ' entry' : ' entries')
    one('.empty').hidden = count > 0
    reset.hidden = !search.value && !area?.value
    if (location.protocol !== 'file:') {
      const url = new URL(location.href)
      for (const [key,val] of [['q',search.value],['area',area?.value]]) {
        if (val) url.searchParams.set(key,val)
        else url.searchParams.delete(key)
      }
      history.replaceState(null,'',url)
    }
  }
  search.addEventListener('input',filter)
  area?.addEventListener('change',filter)
  reset.addEventListener('click', () => {
    search.value = ''
    if (area) area.value = ''
    filter()
    search.focus()
  })
  filter()
}
const subject = one('[name="subject"]')
if (subject && params.get('product')) subject.value = 'Product enquiry — ' + params.get('product').slice(0,120)
const panel = one('.panel')
panel?.addEventListener('submit', async e => {
  e.preventDefault()
  const button = panel.querySelector('button')
  if (button.disabled) return
  const status = panel.querySelector('.feedback')
  const application = Boolean(panel.elements.resume)
  button.disabled = true
  status.textContent = 'Sending…'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 60000)
  try {
    const response = await fetch(panel.action, {
      method: 'POST', body: new FormData(panel), headers: { Accept:'application/json' }, signal: controller.signal
    })
    if (!response.ok) throw Error('Submission failed')
    status.textContent = application ? 'Thank you. Your application has been sent.' : 'Thank you. Your message has been sent.'
    panel.reset()
  } catch {
    status.textContent = 'We couldn’t confirm delivery. Please try again or email info@bloemed.com.'
  } finally {
    clearTimeout(timer)
    button.disabled = false
  }
})
