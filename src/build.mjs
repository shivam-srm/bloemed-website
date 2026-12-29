import { readFileSync, writeFileSync } from 'node:fs'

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

function buildPages({categories,products},icon,therapyIcon) {
  const files={}
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const address='17, Radhe Park, Near Asho Palav, Vatva, Ahmedabad 382440, Gujarat, India'
  const email='<a href="mailto:info@bloemed.com">info@bloemed.com</a>'
  const phone='<a href="tel:+917985656616">+91 79856 56616</a>'
  const map='https://maps.google.com/maps?q='+encodeURIComponent(address)
  const name='Bloemed Pharmaceuticals'
  const link=(slug,label,cls='')=>`<a class="${cls}" href="${slug}.html">${label}</a>`
  const action=(slug,label,cls='button')=>link(slug,label+icon('arrow'),cls)
  const kicker=label=>`<p class="kicker">${label}</p>`
  const logo=`<a href="index.html" class="brand" aria-label="${name} home">
    <img src="assets/molecule.svg" alt="" width="46" height="46">
    <span>Bloe<b>med</b><small>Pharmaceuticals</small></span></a>`
  const areas=Object.entries(categories)
  const areasLinks=areas.map(([slug,label])=>link(slug,esc(label))).join('\n')
  const company=link('about','About Bloemed')+link('management','Management')
  const business=link('domesticpharmaceuticals','Pharmaceuticals')+link('domesticnutraceuticals','Nutraceuticals')
  const motionButton=`<button type="button" class="circle motion-toggle" hidden aria-label="Pause animation" title="Pause animation">${icon('pause')}${icon('play')}</button>`
  const footer=`<footer><div class="wrap">
    <div class="footer-grid">
      <div>${logo}<p>${name} Private Limited<br>${address}</p></div>
      <div><h3>Company</h3>${company}${link('careers','Careers')}</div>
      <div><h3>Our business</h3>${business}${link('products','All products')}</div>
      <div><h3>Get in touch</h3>${email}${phone}${link('contact','Contact us')}</div>
    </div>
    <div class="fineprint">${motionButton}<span>© ${name} Private Limited</span>
      <a href="https://www.facebook.com/profile.php?id=61556404896538">Facebook ${icon('up')}</a>
      <a href="https://www.linkedin.com/in/devshivang">Developed by Shivam Rai</a>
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
        <label class="field">${icon('search')}<input autofocus type="search" name="q" placeholder="Search by brand or ingredient" aria-label="Product search"></label>
        <button class="button">Search ${icon('arrow')}</button>
      </form>
      <p>Browse by therapeutic area</p><div class="quick">${areasLinks}</div>
    </dialog>`
  }
  function page(slug,title,desc,body) {
    const home=slug==='index'
    const headline=esc(home?name+' Private Limited':title+' | '+name)
    files[slug+'.html']=`<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${headline}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="https://www.bloemed.com/${home?'':slug+'.html'}">
  <link rel="icon" href="assets/molecule.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;450;500;550;600;650;700;750;800&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/bloemed.css">
  <script src="assets/bloemed.js" defer></script>
  <script src="assets/motion.js" defer></script>
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  ${header(slug)}
  <main id="content">${body}</main>
  ${footer}
</body>
</html>
`
  }
  const slides=[
    [name,'Advancing health.','Enriching lives.','We develop and manufacture quality pharmaceuticals and nutraceuticals to make healthcare more accessible across India.','products','Explore Products','about','About Us','capsule'],
    ['Pharmaceuticals','From research','to patient care.','Our formulations span 12 therapeutic areas, from respiratory care and anti-infectives to paediatrics.','domesticpharmaceuticals','Our Medicines','products','All Products','lab'],
    ['Nutraceuticals','Nutrition for','everyday health.','Explore our work in vitamins, minerals and dietary supplements for different nutritional needs.','domesticnutraceuticals','Explore Nutrition','contact','Contact Us','leaf']
  ]
  const photo=type=>`<div class="photo ${type}" aria-hidden="true"><img alt="" loading="lazy" src="assets/${type==='capsule'?'capsule':'research-nutrition'}.png"></div>`
  const controls=(key,what)=>`<div class="arrows"><button class="circle prev" data-${key}="-1" aria-label="Previous ${what}">${icon('arrow')}</button><button class="circle" data-${key}="1" aria-label="Next ${what}">${icon('arrow')}</button></div>`
  const areaCards=areas.map(([slug,label])=>`<a class="area" href="${slug}.html">${therapyIcon(slug)}<h3>${esc(label)}</h3>${icon('up')}</a>`).join('\n')
  const areaSection=`<section class="wrap block therapies" id="therapies">
    <div class="between"><div>${kicker('Our portfolio')}<h2>Therapeutic areas</h2></div>
    <div class="rail-tools">${action('products','View all products','text-link')}${controls('rail','therapeutic areas')}</div></div>
    <div class="rail">${areaCards}</div>
  </section>`
  const contactStrip=`<section class="band"><div class="wrap between"><h2>Have a question for our team?</h2>${action('contact','Get in touch')}</div></section>`
  const leadership=`<section class="wrap block split">
    <img class="portrait" loading="lazy" src="image/team-2.jpg" alt="Rajeev Srivastava">
    <div>${kicker('Leadership')}<h2>Rajeev Srivastava</h2><h3>Founder, CEO &amp; Chief Marketing Officer</h3>
      <p>Rajeev founded Bloemed after a career in pharmaceutical sales and marketing at Emcure, Nicholas Piramal, Cadila Pharma and Trexgen.</p>
      ${action('management','Meet our founder','text-link')}</div>
    </section>`
  page('index','Home',slides[0][3],`
    <section class="hero" aria-label="About Bloemed" aria-roledescription="carousel">
      <div aria-live="polite" aria-atomic="true">
      ${slides.map(([tag,a,b,desc,url,cta,url2,cta2,pic],i)=>`<div class="slide"${i?' hidden':''}>
        ${i?photo(pic):'<img src="assets/capsule.png" fetchpriority="high" class="hero-art" alt=""><canvas class="orbit" aria-hidden="true"></canvas>'}
        <div class="wrap"><div class="copy">${kicker(tag)}
          <h1><span class="line"><span>${a}</span></span><span class="line"><span>${b}</span></span></h1>
          <p class="lead">${desc}</p>
          <div class="actions">${action(url,cta)}${link(url2,cta2,'button outline')}</div>
        </div></div></div>`).join('\n')}
      </div>
      <div class="wrap slider-bar">${controls('slide','slide')}<span class="progress"><b>01</b><i></i>03</span>${motionButton}</div>
    </section>
    ${areaSection}
    <section class="science"><div class="wrap split block">
      <div class="helix"><canvas aria-hidden="true"></canvas></div><div>${kicker('About Bloemed')}<h2>Based in Ahmedabad.<br>Focused on patients.</h2>
      <p>We founded Bloemed Pharmaceuticals in 2021 to make quality medicines more affordable. Our team brings together research, manufacturing and distribution for the Indian market.</p>
      ${action('about','Our story','text-link')}</div>
    </div></section>
    <section class="wrap block">${kicker('Our business')}<h2>Medicines and nutrition</h2>
      <div class="twins">
        <a href="domesticpharmaceuticals.html">${photo('capsule')}<h3>Pharmaceuticals ${icon('up')}</h3><p>Explore our range of formulations across 12 areas of care.</p></a>
        <a href="domesticnutraceuticals.html">${photo('leaf')}<h3>Nutraceuticals ${icon('up')}</h3><p>Discover vitamins, minerals and dietary supplements.</p></a>
      </div>
    </section>
    <div class="tint">${leadership}</div>${contactStrip}`)
  const intro=(label,title,description='')=>`<div class="intro">${kicker(label)}<h1>${esc(title)}</h1>${description?`<p class="lead">${esc(description)}</p>`:''}</div>`
  const feature=(tag,title,desc,pic,extra='')=>`<section class="tint"><div class="wrap split block"><div>${intro(tag,title,desc)}${extra}</div>${photo(pic)}</div></section>`
  const points=(label,title,items)=>`<section class="wrap block split points"><div>${kicker(label)}<h2>${title}</h2></div><div>${items.map(([heading,copy])=>`<article><h3>${heading}</h3><p>${copy}</p></article>`).join('\n')}</div></section>`
  page('about','About us','Meet Bloemed, an Ahmedabad-based pharmaceutical company founded in 2021.',
    feature('About us','Our story','A team of pharmaceutical professionals founded Bloemed in Ahmedabad in 2021. We share a goal of making quality medicines more affordable and accessible.','lab',action('products','Explore products'))+
    points('Our approach','How we work',[
      ['Research and development','We work with scientists and academic partners to study unmet patient needs and develop new formulations.'],
      ['Manufacturing and quality','Our teams follow Good Manufacturing Practices (GMP) and take responsibility for consistency across production.'],
      ['People and communities','Honesty, respect and inclusion guide our decisions. We support community health education and work to reduce our environmental impact.'],
      ['Looking ahead','We serve the Indian market today and aim to bring our medicines to patients in more countries.']
    ])+'<div class="tint">'+leadership+'</div>'+contactStrip)
  page('management','Management','Meet Rajeev Srivastava, founder, CEO and Chief Marketing Officer of Bloemed Pharmaceuticals.',`
    <section class="wrap split block profile"><img class="portrait" src="image/team-2.jpg" alt="Rajeev Srivastava"><div>${intro('Management','Rajeev Srivastava')}
      <h3>Founder, CEO &amp; Chief Marketing Officer</h3>
      <p>Rajeev began his career at Emcure, working in pharmaceutical sales. At Nicholas Piramal, now part of Abbott, he gained experience in marketing medicines across international markets.</p>
      <p>He went on to work in regulatory and operational roles at Cadila Pharma before helping lead marketing at Trexgen. At Bloemed, he brings these teams together to expand access to medicines and nutritional products.</p>
      ${action('about','About Bloemed','text-link')}</div></section>${contactStrip}`)
  page('domesticpharmaceuticals','Domestic pharmaceuticals',slides[1][3],
    feature('Our business','Pharmaceuticals','We develop, manufacture and market pharmaceutical formulations in India across 12 therapeutic areas.','capsule',action('products','Find a product'))+
    areaSection+points('Formulations','Our range',[
      ['Oral medicines','Our portfolio includes tablets, capsules, syrups and drops, with paediatric formulations listed separately.'],
      ['Topical formulations','Our dermatology range includes creams and other topical preparations.'],
      ['Injectables','Our injectable formulations span several areas, including anti-infectives and pain management.']
    ])+contactStrip)
  page('domesticnutraceuticals','Domestic nutraceuticals',slides[2][3],
    feature('Our business','Nutraceuticals','We develop nutritional supplements for the Indian market, from essential vitamins and minerals to specialised formulations.','leaf',action('products','Browse products'))+
    points('Nutrition','Our focus',[
      ['Vitamins and minerals','Our formulations include vitamin D3, B-complex vitamins, iron and zinc in a range of formats.'],
      ['Specialised supplements','Our team combines nutrients in formulations for areas such as bone health and women’s health.'],
      ['Product development','We research ingredients and delivery formats, including drops, tablets and soft gels.']
    ])+contactStrip)

  function catalogue(category){
    const all=!category
    const title=all?'Our products':categories[category]
    const records=products.filter(p=>all||p.slug===category)
    const rows=records.map(({slug,name,img,info})=>`
      <details class="product" data-area="${slug}">
        <summary>${therapyIcon(slug)}<span>${esc(name)}</span><small>${esc(categories[slug])}</small>${icon('plus')}</summary>
        <div class="details">
          ${img?`<img src="${img}" alt="${esc(name)} product image" loading="lazy">`:''}
          <div>${info.length?`<h3>Formulation</h3><ul>${info.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>`:'<p>Contact Bloemed for the current formulation and pack information.</p>'}
          <a class="text-link" href="contact.html?product=${encodeURIComponent(name)}">Enquire about ${esc(name)} ${icon('arrow')}</a></div>
        </div>
      </details>`).join('\n')
    const desc=all?'Browse Bloemed products by brand, ingredient or therapeutic area.':`Explore ${title.toLowerCase()} products from Bloemed Pharmaceuticals.`
    page(category||'products',title,desc,`<section class="wrap block catalogue">
      ${all?intro('Portfolio',title):action('products','All products','text-link back')+intro('Therapeutic area',title)}
      <div class="filters">
        <label class="field">${icon('search')}<input type="search" aria-label="Search by brand or ingredient" placeholder="Search by brand or ingredient"></label>
        ${all?`<select aria-label="Therapeutic area"><option value="">All therapeutic areas</option>${areas.map(([slug,label])=>`<option value="${slug}">${esc(label)}</option>`).join('')}</select>`:''}
        <button class="plain reset" hidden>Clear filters</button>
      </div>
      <p class="count" role="status">${records.length} ${records.length===1?'entry':'entries'}</p>
      <div class="empty" hidden><h2>No matching products</h2><p>Try a shorter name or check the spelling.</p>${action('products','Browse all products','text-link')}</div>
      <div class="listing">${rows}</div>
      <p class="note">For information only. Confirm current details on the approved product label. Consult a qualified healthcare professional for medical advice.</p>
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
  page('contact','Contact us','Phone, email and office location for Bloemed Pharmaceuticals in Ahmedabad.',`
    <section class="tint"><div class="wrap split block forms">
      <div>${intro('Contact us','Get in touch','For product information, business enquiries and general questions, reach our team in Ahmedabad.')}
        <div class="contact-info">
          <div>${icon('phone')}${phone}</div><div>${icon('mail')}${email}</div>
          <div>${icon('pin')}<a href="${map}">${address}</a></div>
        </div><a class="text-link" href="${map}">Open in Google Maps ${icon('up')}</a>
      </div>${form(false)}
    </div></section>
    <iframe src="${map}&amp;z=15&amp;output=embed" title="Bloemed office in Ahmedabad" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`)
  page('careers','Careers','Explore careers at Bloemed Pharmaceuticals and submit your résumé.',`
    <section class="tint"><div class="wrap split block forms">
      <div>${intro('Careers','Join our team','Build a career in pharmaceutical sales, business development or product management. Tell us where you’d like to contribute.')}
        <p>We offer mentorship from experienced colleagues and a workplace where people from different backgrounds can grow together.</p>
        ${photo('lab')}
      </div>${form(true)}
    </div></section>`)
  files['home.html']='<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=index.html"><title>Bloemed Pharmaceuticals</title><a href="index.html">Visit Bloemed Pharmaceuticals</a></html>\n'
  files['404.shtml']='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Bloemed</title><link rel="stylesheet" href="/assets/bloemed.css"></head><body><main class="wrap block"><p class="kicker">Bloemed Pharmaceuticals</p><h1>Page not found</h1><p>We could not find the page you requested.</p><div class="actions"><a class="button" href="/index.html">Home</a><a class="button outline" href="/products.html">Browse products</a></div></main></body></html>\n'
  return files
}

const data = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url)))
for (const [file, html] of Object.entries(buildPages(data,icon,therapyIcon))) {
  writeFileSync(new URL('../'+file, import.meta.url),html)
}
