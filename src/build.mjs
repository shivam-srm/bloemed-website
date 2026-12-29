import { readFileSync, writeFileSync } from 'node:fs'

// Inline this before the page content so a slow script cannot hold up dismissal.
function showPreloader() {
  const loader = document.querySelector('.preloader')
  const navigation = performance.getEntriesByType('navigation')[0]
  const internal = document.referrer && new URL(document.referrer).origin === location.origin
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = false
  try { paused = localStorage.getItem('bloemed-motion') === 'off' } catch {}
  if (paused || reduced.matches || location.hash || navigation?.type === 'back_forward' ||
      (internal && navigation?.type !== 'reload')) {
    loader.remove()
    return
  }

  const start = performance.now()
  const listeners = new AbortController()
  const options = {signal:listeners.signal, once:true, passive:true}
  function dismiss() {
    if (listeners.signal.aborted) return
    listeners.abort()
    clearTimeout(limit)
    loader.classList.add('leaving')
    setTimeout(() => loader.remove(), 260)
  }
  const limit = setTimeout(dismiss, 1650)
  for (const event of ['keydown','pointerdown','wheel']) {
    window.addEventListener(event, dismiss, options)
  }
  window.addEventListener('pagehide', () => loader.remove(), options)
  reduced.addEventListener('change', dismiss, options)
  document.addEventListener('DOMContentLoaded', async () => {
    const images = document.querySelectorAll('.preloader img, .hero-art')
    await Promise.allSettled([...images].map(img => img.decode()))
    if (!listeners.signal.aborted) {
      setTimeout(dismiss, Math.max(0, 850 - (performance.now() - start)))
    }
  }, options)
  loader.hidden = false
}

function icon(key,cls='') {
  const paths={
    arrow:'M4 12h16m-7-7 7 7-7 7',
    up:'M5 19 19 5M6 5h13v13',
    down:'m6 9 6 6 6-6',
    search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2.1 5.4L21 21',
    menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
    pause:'M9 5v14m6-14v14',play:'M7 4v16l12-8Z',
    plus:'M4 12h16m-8-8v16',
    pin:'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 0 1 15 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
    mail:'M2 5h20v14H2zM2 5l10 8L22 5',
    phone:'M3 4q1-2 5-1l2 5-2 2q1 4 6 6l2-2 5 2q1 4-1 5C10 22 2 14 3 4Z'
  }
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
}

function therapyIcon(key) {
  const art={
    nutraceuticals:'M6 42 32 16M12 36C-1 13 23 9 42 5c0 21-3 39-30 31ZM22 26V16m0 10h10',
    antiInfective:'M24 4 42 11v10q0 15-18 23Q6 36 6 21V11Zm-3 10h6v6h6v6h-6v6h-6v-6h-6v-6h6Z',
    bonehealth:'M29 10a6 6 0 1 1 12 1 6 6 0 1 1-2 12l-3-1-14 14 1 3a6 6 0 1 1-12-2 6 6 0 1 1 1-12l14-14Z',
    dermatology:'M4 19q6-6 12 0t12 0 12 0l4 3M4 27q6-6 12 0t12 0 12 0l4 3M4 35q6-6 12 0t12 0 12 0l4 3M14 7q8 3 8 14M27 10l4-5M6 11h3',
    diabetology:'M5 19C3 6 17 2 24 13 31 2 46 6 43 20q-1 8-19 21Q12 32 9 29M3 24h12l4-7 6 14 4-9 2 2h7',
    gynaecology:'M38 18a14 14 0 1 1-28 0 14 14 0 1 1 28 0ZM24 32v13m-7-6h14M17 18a7 7 0 0 1 7-7',
    gastroenterology:'M19 4v10c0 10 5 12-1 14C7 28 5 33 5 43m8 0c0-10 3-9 12-6 17 5 24-24 10-26-4-1-6 2-8 1-2-1-1-5-1-8m9 20q-1 7-8 7',
    hematology:'M24 4S9 21 9 29a15 15 0 1 0 30 0C39 20 24 4 24 4Zm-8 25a8 8 0 0 0 8 8',
    hepatology:'M4 36C3 8 12 8 25 11c6 1 17 1 19 4-2 7-7 10-17 12C18 28 4 45 4 36Zm22-25q3 9-1 16m-4-9-5 3',
    paediatrics:'M23 9C14 9 8 15 8 21c-7 0-7 11 1 10 4 15 26 15 30 0 8 1 8-10 1-10C39 13 31 9 23 9Zm0 0c-6-7 7-9 7-2s-10 12-10 6m-3 10v2m14-2v2m-11 6q4 5 8 0',
    painfever:'M27 25V9a5 5 0 0 0-10 0v16a10 10 0 1 0 10 0ZM22 17v13m4 4a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm6-24h5m-5 6h3m-3 6h5',
    respiratory:'M24 4v14m0 0-11 12m11-12 11 12M19 16c0-11-7-4-11 5-5 11-6 23 1 21l8-3q3-1 3-6v-9m9-8c0-11 7-4 11 5 5 11 6 23-1 21l-8-3q-3-1-3-6v-9',
    urology:'M18 18c7-6 0-15-7-10C1 14 2 35 11 35c8 0 10-8 5-12m14-5c-7-6 0-15 7-10 10 6 9 27 0 27-8 0-10-8-5-12M14 20q8 1 8 11v12m12-23q-8 1-8 11v12'
  }
  return `<svg class="therapy-icon" viewBox="0 0 48 48" stroke="currentColor" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${art[key]}"/></svg>`
}

function buildPages({categories,products},icon,therapyIcon,copy) {
  const origin = new URL(process.env.SITE_URL || 'https://bloemed-website.vercel.app').origin
  const previewImage = origin + '/assets/bloemed-preview.jpg'
  const urls = []
  const {about,leader,pharma,nutrition,careers,contact} = copy
  const files={}
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const address='17, Radhe Park, Near Asho Palav, Vatva, Ahmedabad-382440 Gujarat (India)'
  const email='<a href="mailto:info@bloemed.com">info@bloemed.com</a>'
  const phone='<a href="tel:+917985656616">+91 7985656616</a>'
  const map='https://maps.google.com/maps?q='+encodeURIComponent(address)
  const name='Bloemed Pharmaceuticals'
  const link=(slug,label,cls='')=>`<a class="${cls}" href="${slug}.html">${label}</a>`
  const action=(slug,label,cls='button')=>link(slug,label+icon('arrow'),cls)
  const kicker=label=>`<p class="kicker">${label}</p>`
  const molecule=readFileSync(new URL('../assets/bloemed-molecule.svg', import.meta.url),'utf8')
  const preloader=`<div class="preloader" aria-hidden="true" hidden>
    <div class="loader-mark">
      <img src="assets/bloemed-wordmark.webp" alt="" width="1866" height="843">
      ${molecule}
    </div>
    <svg class="loader-trace" viewBox="0 0 240 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <defs><path id="heartbeat" pathLength="1" d="M2 23H82L92 15 101 27 112 3 123 41 134 16 142 23H238"/></defs>
      <use href="#heartbeat" opacity=".13"/>
      <use href="#heartbeat" class="trace-line"/>
    </svg>
  </div>
  <script>(${showPreloader})()</script>`
  const logo=`<a href="index.html" class="brand" aria-label="${name} home">
    <img src="assets/bloemed-wordmark.webp" alt="Bloemed Pharmaceuticals Private Limited" width="1866" height="843">
    ${molecule}</a>`
  const areas=Object.entries(categories)
  const areasLinks=areas.map(([slug,label])=>link(slug,esc(label))).join('\n')
  const company=link('about','About Bloemed')+link('management','Management')
  const business=link('domesticpharmaceuticals','Pharmaceuticals')+link('domesticnutraceuticals','Nutraceuticals')
  const motionButton=`<button type="button" class="circle motion-toggle" hidden>${icon('pause')}${icon('play')}<span></span></button>`
  const footer=`<footer><div class="wrap">
    <div class="footer-grid">
      <div>${logo}<p>${name} Private Limited<br>${address}</p></div>
      <div><h3>Company</h3>${company}${link('careers','Careers')}</div>
      <div><h3>Our business</h3>${business}${link('products','All products')}</div>
      <div><h3>Get In Touch</h3>${email}${phone}${link('contact','Contact us')}</div>
    </div>
    <div class="fineprint">${motionButton}<span>© ${name} Private Limited</span>
      <a href="https://www.facebook.com/profile.php?id=61556404896538">Facebook ${icon('up')}</a>
      <a href="https://www.techwithshivam.in/" target="_blank" rel="noopener noreferrer">Designed by Shivam</a>
    </div>
  </div></footer>`
  function header(slug){
    const current=test=>test?' class="active"':''
    function group(id,title,items,test){
      return `<li${current(test)}><details class="nav-group">
        <summary>${title}${icon('down')}</summary>
        <div class="dropdown ${id}">${items}</div></details></li>`
    }
    return `<header>
      <div class="wrap top">
        ${logo}
        <nav id="navigation" aria-label="Main"><ul>
          <li${current(slug==='index')}>${link('index','Home')}</li>
          ${group('company','About Us',company,['about','management'].includes(slug))}
          ${group('business','Our Business',business,slug.startsWith('domestic'))}
          ${group('products','Products',action('products','All products','all')+areasLinks,slug==='products'||slug in categories)}
          <li${current(slug==='careers')}>${link('careers','Careers')}</li>
        </ul></nav>
        <div class="utilities">
          <button data-search class="plain search-button" aria-label="Search products" aria-haspopup="dialog">${icon('search')}</button>
          ${link('contact','Contact Us'+icon('up'),'button')}
          <button class="plain mobile" aria-controls="navigation" aria-expanded="false" aria-label="Toggle navigation">${icon('menu')}${icon('close')}</button>
        </div>
      </div>
    </header>
    <dialog aria-labelledby="find-title">
      <button type="button" aria-label="Close search" class="circle close">${icon('close')}</button>
      <h2 id="find-title">Find a product</h2>
      <form action="products.html" role="search">
        <label class="field">${icon('search')}<input autofocus type="search" name="q" placeholder="Brand or ingredient" aria-label="Product search"></label>
        <button class="button">Search ${icon('arrow')}</button>
      </form>
      <p>Browse by therapeutic area</p><div class="quick">${areasLinks}</div>
    </dialog>`
  }
  function page(slug,title,desc,body) {
    const home=slug==='index'
    const headline=esc(home?name+' | '+copy.tagline:title+' | '+name)
    const url=origin+'/'+(home?'':slug+'.html')
    urls.push(url)
    files[slug+'.html']=`<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${headline}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#ffffff">
  <meta property="og:site_name" content="${name}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${headline}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${previewImage}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${name} — ${esc(copy.tagline)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${headline}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${previewImage}">
  <meta name="twitter:image:alt" content="${name} — ${esc(copy.tagline)}">
  <link rel="icon" href="assets/bloemed-molecule.svg" type="image/svg+xml">
  <link rel="preload" as="image" href="assets/bloemed-wordmark.webp">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;450;500;550;600;650;700;750;800&amp;display=swap" rel="stylesheet" media="print" onload="this.media='all'">
  <link rel="stylesheet" href="assets/bloemed.css?v=4">
  <script src="assets/bloemed.js?v=2" defer></script>
  <script src="assets/motion.js?v=3" defer></script>
</head>
<body>
  ${preloader}
  <a class="skip" href="#content">Skip to content</a>
  ${header(slug)}
  <main id="content">${body}</main>
  ${footer}
</body>
</html>
`
  }
  const slides=[
    [name+' Private Limited',copy.tagline.split(' Health')[0],copy.tagline.slice(copy.tagline.indexOf('Health')),copy.intro,'products','Explore Products','about','About Us','capsule'],
    [name,'Domestic','Pharmaceuticals',pharma[1].split(', including')[0]+'.','domesticpharmaceuticals','Read More','products','All Products','lab'],
    [name,'Domestic','Nutraceuticals',nutrition[3].split('. ')[0]+'.','domesticnutraceuticals','Read More','contact','Contact Us','leaf']
  ]
  const photo=type=>`<div class="photo ${type}" aria-hidden="true"><img alt="" loading="lazy" src="assets/${type==='capsule'?'capsule':'research-nutrition'}.png"></div>`
  const controls=(key,what)=>`<div class="arrows"><button class="circle prev" data-${key}="-1" aria-label="Previous ${what}">${icon('arrow')}</button><button class="circle" data-${key}="1" aria-label="Next ${what}">${icon('arrow')}</button></div>`
  const areaCards=areas.map(([slug,label])=>`<a class="area" href="${slug}.html">${therapyIcon(slug)}<h3>${esc(label)}</h3>${icon('up')}</a>`).join('\n')
  const areaSection=`<section class="wrap block therapies" id="therapies">
    <div class="between"><div>${kicker('Product portfolio')}<h2>Therapeutic areas</h2></div>
    <div class="rail-tools">${action('products','View all products','text-link')}${controls('rail','therapeutic areas')}</div></div>
    <div class="rail">${areaCards}</div>
  </section>`
  const contactStrip=`<section class="band"><div class="wrap between"><h2>Please Feel Free To Contact Us</h2>${action('contact','Get in touch')}</div></section>`
  const leadership=`<section class="wrap block split">
    <img class="portrait" loading="lazy" src="image/team-2.jpg" alt="Rajeev Srivastava">
    <div>${kicker('Management')}<h2>Rajeev Srivastava</h2><h3>Founder, CEO &amp; Chief Marketing Officer</h3>
      <p>${esc(leader[0])}</p>
      ${action('management','Read More','text-link')}</div>
    </section>`
  page('index','Home',`Explore Bloemed Pharmaceuticals’ medicines and nutraceuticals across ${areas.length} therapeutic areas, from bone health to respiratory care.`,`
    <section class="hero" aria-label="About Bloemed" aria-roledescription="carousel">
      <div aria-live="polite" aria-atomic="true">
      ${slides.map(([tag,a,b,desc,url,cta,url2,cta2,pic],i)=>`<div class="slide"${i?' hidden':''}>
        ${i?photo(pic):'<img src="assets/capsule.png" fetchpriority="high" class="hero-art" alt=""><canvas class="orbit" aria-hidden="true"></canvas>'}
        <div class="wrap"><div class="copy">${kicker(tag)}
          <h1><span class="line"><span>${esc(a)}</span></span> <span class="line"><span>${esc(b)}</span></span></h1>
          <p class="lead">${esc(desc)}</p>
          <div class="actions">${action(url,cta)}${link(url2,cta2,'button outline')}</div>
        </div></div></div>`).join('\n')}
      </div>
      <div class="wrap slider-bar">${controls('slide','slide')}<span class="progress"><b>01</b><i></i>03</span>${motionButton}</div>
    </section>
    ${areaSection}
    <section class="science" id="science"><div class="wrap split block">
      <div class="helix"><canvas aria-hidden="true"></canvas>${motionButton}</div><div>${kicker('About Us')}<h2>About Bloemed</h2>
      <p>${esc(about[1])}</p>
      ${action('about','Read More','text-link')}</div>
    </div></section>
    <section class="wrap block">${kicker(name)}<h2>Our Business</h2>
      <div class="twins">
        <a href="domesticpharmaceuticals.html">${photo('capsule')}<h3>Domestic Pharmaceuticals ${icon('up')}</h3><p>${esc(copy.pharmaceuticals)}</p></a>
        <a href="domesticnutraceuticals.html">${photo('leaf')}<h3>Domestic Nutraceuticals ${icon('up')}</h3><p>${esc(copy.nutraceuticals)}</p></a>
      </div>
    </section>
    <div class="tint">${leadership}</div>${contactStrip}`)
  const intro=(label,title,description='')=>`<div class="intro">${kicker(label)}<h1>${esc(title)}</h1>${description?`<p class="lead">${esc(description)}</p>`:''}</div>`
  const feature=(tag,title,desc,pic,extra='')=>`<section class="tint"><div class="wrap split block"><div>${intro(tag,title,desc)}${extra}</div>${photo(pic)}</div></section>`
  const points=(label,title,items)=>`<section class="wrap block split points"><div>${kicker(label)}<h2>${title}</h2></div><div>${items.map(([heading,copy])=>`<article><h3>${heading}</h3><p>${copy}</p></article>`).join('\n')}</div></section>`
  const prose=paragraphs=>`<section class="wrap block prose">${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</section>`
  const disclosures=items=>`<div class="read-more">${items.map(([title,body])=>
    `<details><summary>${esc(title)}${icon('plus')}</summary><p>${esc(body)}</p></details>`
  ).join('')}</div>`
  const parts=text=>text.split(/: (.*)/).slice(0,2)
  const purpose=[2,4].map(i=>[esc(about[i]),esc(about[i+1])])
  page('about','About Bloemed','Learn about Bloemed Pharmaceuticals, founded in 2021, and its approach to research, manufacturing, quality and patient care.',
    feature(about[0],'About Bloemed',about[1],'lab',action('products','Product Portfolio'))+
    points(name,'Our Mission &amp; Vision',purpose)+
    `<section class="tint"><div class="wrap split block points"><div>${kicker(about[0])}<h2>${esc(about[6])}</h2></div>
      ${disclosures(about.slice(7,14).map(parts))}</div></section>
    <section class="wrap block split points"><div>${kicker(about[0])}<h2>${about[14]}</h2>
      <p>${esc(about[15].split(' •')[0])}</p>
      <div class="topics">${areasLinks}${link('domesticnutraceuticals','Nutraceuticals')}</div>
      <p>${esc(about[15].split('list... ')[1])}</p>${action('products','Product list','text-link')}</div>
      <div>${[16,18,20,22,24].map(i=>`<article><h3>${esc(about[i])}</h3><p>${esc(about[i+1])}</p></article>`).join('')}</div>
    </section><div class="tint">${leadership}</div>`+contactStrip)
  page('management','Management','Meet Rajeev Srivastava, founder, CEO and Chief Marketing Officer of Bloemed Pharmaceuticals, and explore his career in pharmaceutical sales and marketing.',`
    <section class="tint"><div class="wrap split block profile"><img class="portrait" src="image/team-2.jpg" alt="Rajeev Srivastava">
      <div>${intro('Management','Rajeev Srivastava')}
      <h3>Founder, CEO &amp; Chief Marketing Officer</h3>
      <p>${esc(leader[0])}</p><p>${esc(leader[1])}</p></div></div></section>${prose(leader.slice(2))}${contactStrip}`)
  page('domesticpharmaceuticals','Domestic Pharmaceuticals','Explore Bloemed’s domestic pharmaceutical formulations, including anti-infectives, dermatology, gastroenterology and paediatric products.',
    feature('Our Business','Domestic Pharmaceuticals',pharma[0],'capsule',action('products','Product Portfolio'))+
    `<section class="wrap block split points"><div>${kicker(name)}<h2>Therapeutic areas</h2><p>${esc(pharma[1])}</p></div>
      ${disclosures(pharma.slice(2,12).map(parts))}</section><div class="tint">${prose(pharma.slice(12))}</div>`+areaSection+contactStrip)
  page('domesticnutraceuticals','Domestic Nutraceuticals','Learn about Bloemed’s nutraceutical formulations, including vitamins, minerals and specialised dietary supplements for different nutritional needs.',
    feature('Our Business','Domestic Nutraceuticals',nutrition[0],'leaf',action('nutraceuticals','View Nutraceuticals'))+
    `<section class="wrap block split points"><div>${kicker(name)}<h2>Nutraceutical Formulations</h2>
      <p>${esc(nutrition[1])}</p><p>${esc(nutrition[2])}</p></div>
      <div>${nutrition.slice(3).map(p=>`<p>${esc(p)}</p>`).join('')}</div></section>`+contactStrip)
  function catalogue(category){
    const all=!category
    const title=all?'Our products':categories[category]
    const records=products.filter(p=>all||p.slug===category)
    const rows=records.map(({slug,name,img,alternate,info})=>`
      <details class="product" data-area="${slug}">
        <summary>${img?`<img class="thumb" src="${esc(img)}" alt="" loading="lazy" decoding="async">`:therapyIcon(slug)}<span>${esc(name)}</span><small>${esc(categories[slug])}</small>${icon('plus')}</summary>
        <div class="details">
          ${img?`<div class="packs">${[img,alternate].filter(Boolean).map((src,i)=>`
            <a class="pack" href="${esc(src)}" aria-label="Enlarge ${esc(name)} photo${alternate?' '+(i+1):''}">
              <img src="${esc(src)}" alt="${esc(name)}${i?' alternate view':''}" loading="lazy">${icon('search')}
            </a>`).join('')}</div>`:''}
          <div>${info.length?`<h3>Formulation</h3><ul>${info.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>`:'<p>Contact Bloemed for the current formulation and pack information.</p>'}
          <a class="text-link" href="contact.html?product=${encodeURIComponent(name)}">Enquire about ${esc(name)} ${icon('arrow')}</a></div>
        </div>
      </details>`).join('\n')
    const examples=records.slice(0,3).map(p=>p.name).join(', ')
    const desc=all
      ? 'Search the Bloemed product catalogue by brand, ingredient or therapeutic area. View formulations and contact our team about specific products.'
      : `Explore Bloemed’s ${title.toLowerCase()} portfolio (${examples}). Contact our team for product information and availability.`
    page(category||'products',title,desc,`<section class="wrap block catalogue">
      ${all?intro(name,title,copy.portfolio):action('products','All products','text-link back')+intro('Therapeutic area',title)}
      <div class="filters">
        <label class="field">${icon('search')}<input type="search" aria-label="Search by brand or ingredient" placeholder="Brand or ingredient"></label>
        ${all?`<select aria-label="Therapeutic area"><option value="">All therapeutic areas</option>${areas.map(([slug,label])=>`<option value="${slug}">${esc(label)}</option>`).join('')}</select>`:''}
        <button class="plain reset" hidden>Clear filters</button>
      </div>
      <p class="count" role="status">${records.length} ${records.length===1?'entry':'entries'}</p>
      <div class="empty" hidden><h2>No matching products</h2><p>Try a shorter name or check the spelling.</p>${action('products','Browse all products','text-link')}</div>
      <div class="listing">${rows}</div>
      <dialog class="pack-view" aria-labelledby="pack-title">
        <button type="button" class="circle close" aria-label="Close photo">${icon('close')}</button>
        <h2 id="pack-title"></h2>
        <div class="pack-frame" tabindex="0" role="region" aria-label="Product photo"><img alt=""></div>
        <button type="button" class="text-link pack-zoom">${icon('search')}<span>Zoom in</span></button>
      </dialog>
      <p class="note">Confirm product details with Bloemed Pharmaceuticals. Consult a qualified healthcare professional for medical advice.</p>
    </section>${contactStrip}`)
  }
  catalogue()
  for (const [slug] of areas) catalogue(slug)
  const form=jobs=>`<form class="panel" action="https://formspree.io/f/xdkopbvk" method="post" ${jobs?'enctype="multipart/form-data"':''}>
    <h2>${jobs?'Apply now':'Send a message'}</h2>
    <label>Full name<input name="name" autocomplete="name" required maxlength="120"></label>
    <label>Email address<input name="email" autocomplete="email" type="email" required></label>
    ${jobs?`<label>Phone number<input type="tel" autocomplete="tel" name="phone" required></label>
      <label>Position<select name="position" required><option value="">Select position</option><option>Medical Representative</option><option>Area Business Manager</option><option>Product Manager</option><option>Other</option></select></label>
      <label>Résumé (PDF, DOC or DOCX)<input type="file" name="resume" accept=".pdf,.doc,.docx" required></label>`:
      `<label>Subject<input name="subject" maxlength="160" required></label>
      <label>Message<textarea rows="4" name="message" required maxlength="5000" aria-describedby="privacy"></textarea></label>
      <small id="privacy">Please leave out personal medical information.</small>`}
    <button class="button" type="submit">${jobs?'Submit application':'Send message'}${icon('arrow')}</button>
    <div class="feedback" role="status"></div>
  </form>`
  page('contact','Contact us','Contact Bloemed Pharmaceuticals in Ahmedabad, Gujarat. Find our office, call +91 7985656616 or email info@bloemed.com for product enquiries.',`
    <section class="tint"><div class="wrap split block forms">
      <div>${intro(contact[0],contact[1])}
        <div class="contact-info">
          <div>${icon('phone')}${phone}</div><div>${icon('mail')}${email}</div>
          <div>${icon('pin')}<a href="${map}">${address}</a></div>
        </div><a class="text-link" href="${map}">Open in Google Maps ${icon('up')}</a>
      </div>${form(false)}
    </div></section>
    <iframe src="${map}&amp;z=15&amp;output=embed" title="Bloemed office in Ahmedabad" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`)
  page('careers','Careers','Explore careers at Bloemed Pharmaceuticals and submit your résumé for medical representative, business management or product management roles.',`
    <section class="tint"><div class="wrap split block forms">
      <div>${intro(careers[0],careers[1],careers[2])}
        <div class="benefits">${[3,5,7].map(i=>`<article><h3>${careers[i]}</h3><p>${esc(careers[i+1])}</p></article>`).join('')}</div>
        ${photo('lab')}
      </div>${form(true)}
    </div></section>`)
  files['home.html']='<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=index.html"><title>Bloemed Pharmaceuticals</title><a href="index.html">Visit Bloemed Pharmaceuticals</a></html>\n'
  files['404.shtml']='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Bloemed</title><link rel="stylesheet" href="/assets/bloemed.css"></head><body><main class="wrap block"><p class="kicker">Bloemed Pharmaceuticals</p><h1>Page not found</h1><p>We could not find the page you requested.</p><div class="actions"><a class="button" href="/index.html">Home</a><a class="button outline" href="/products.html">Browse products</a></div></main></body></html>\n'
  files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    urls.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')+'\n</urlset>\n'
  files['robots.txt'] = `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
  return files
}

const data = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url)))
const copy = JSON.parse(readFileSync(new URL('./copy.json', import.meta.url)))
for (const [file, html] of Object.entries(buildPages(data,icon,therapyIcon,copy))) {
  writeFileSync(new URL('../'+file, import.meta.url),html)
}
