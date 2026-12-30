import { useState } from 'react'
import { copy, name } from '../site'
import { Action, AreaSection, ContactStrip, Controls, Kicker, Leadership, MotionButton, PageLink, Photo } from '../components/Common'
import { Icon } from '../components/Icon'

const slides = [
  [name + ' Private Limited', copy.tagline.split(' Health')[0], copy.tagline.slice(copy.tagline.indexOf('Health')), copy.intro, 'products', 'Explore Products', 'about', 'About Us', 'capsule'],
  [name, 'Domestic', 'Pharmaceuticals', copy.pharma[1].split(', including')[0] + '.', 'domesticpharmaceuticals', 'Read More', 'products', 'All Products', 'lab'],
  [name, 'Domestic', 'Nutraceuticals', copy.nutrition[3].split('. ')[0] + '.', 'domesticnutraceuticals', 'Read More', 'contact', 'Contact Us', 'leaf'],
]

export default function Home() {
  const [index, setIndex] = useState(0)
  return <>
    <section className="hero" aria-label="About Bloemed" aria-roledescription="carousel">
      <div aria-live="polite" aria-atomic="true">
        {slides.map(([tag, a, b, description, url, cta, url2, cta2, photo], i) => <div className="slide" hidden={i !== index} key={i}>
          {i ? <Photo type={photo} /> : <><img src="/assets/capsule.png" fetchPriority="high" className="hero-art" alt="" /><canvas className="orbit" aria-hidden="true" /></>}
          <div className="wrap"><div className="copy"><Kicker>{tag}</Kicker>
            <h1><span className="line"><span>{a}</span></span>{' '}<span className="line"><span>{b}</span></span></h1>
            <p className="lead">{description}</p><div className="actions"><Action slug={url}>{cta}</Action><PageLink slug={url2} className="button outline">{cta2}</PageLink></div>
          </div></div>
        </div>)}
      </div>
      <div className="wrap slider-bar"><Controls type="slide" label="slide" onMove={direction => setIndex(current => (current + direction + slides.length) % slides.length)} /><span className="progress"><b>{String(index + 1).padStart(2, '0')}</b><i style={{ '--position': `${index * 100}%` }} />03</span><MotionButton /></div>
    </section>
    <AreaSection />
    <section className="science" id="science"><div className="wrap split block"><div className="helix"><canvas aria-hidden="true" /><MotionButton /></div><div><Kicker>About Us</Kicker><h2>About Bloemed</h2><p>{copy.about[1]}</p><Action slug="about" className="text-link">Read More</Action></div></div></section>
    <section className="wrap block"><Kicker>{name}</Kicker><h2>Our Business</h2><div className="twins">
      <PageLink slug="domesticpharmaceuticals"><Photo type="capsule" /><h3>Domestic Pharmaceuticals <Icon name="up" /></h3><p>{copy.pharmaceuticals}</p></PageLink>
      <PageLink slug="domesticnutraceuticals"><Photo type="leaf" /><h3>Domestic Nutraceuticals <Icon name="up" /></h3><p>{copy.nutraceuticals}</p></PageLink>
    </div></section>
    <div className="tint"><Leadership /></div><ContactStrip />
  </>
}
