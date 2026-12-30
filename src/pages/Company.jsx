import { copy, name } from '../site'
import { Action, AreaLinks, AreaSection, ContactStrip, Disclosures, Feature, Intro, Kicker, Leadership, PageLink, Prose } from '../components/Common'

const parts = text => text.split(/: (.*)/).slice(0, 2)

export function About() {
  const { about } = copy
  return <>
    <Feature label={about[0]} title="About Bloemed" description={about[1]} photo="lab"><Action slug="products">Product Portfolio</Action></Feature>
    <section className="wrap block split points"><div><Kicker>{name}</Kicker><h2>Our Mission &amp; Vision</h2></div><div>{[2, 4].map(i => <article key={i}><h3>{about[i]}</h3><p>{about[i + 1]}</p></article>)}</div></section>
    <section className="tint"><div className="wrap split block points"><div><Kicker>{about[0]}</Kicker><h2>{about[6]}</h2></div><Disclosures items={about.slice(7, 14).map(parts)} /></div></section>
    <section className="wrap block split points"><div><Kicker>{about[0]}</Kicker><h2>{about[14]}</h2><p>{about[15].split(' •')[0]}</p>
      <div className="topics"><AreaLinks /><PageLink slug="domesticnutraceuticals">Nutraceuticals</PageLink></div><p>{about[15].split('list... ')[1]}</p><Action slug="products" className="text-link">Product list</Action></div>
      <div>{[16, 18, 20, 22, 24].map(i => <article key={i}><h3>{about[i]}</h3><p>{about[i + 1]}</p></article>)}</div>
    </section><div className="tint"><Leadership /></div><ContactStrip />
  </>
}

export function Management() {
  return <><section className="tint"><div className="wrap split block profile"><img className="portrait" src="/image/team-2.jpg" alt="Rajeev Srivastava" /><div><Intro label="Management" title="Rajeev Srivastava" /><h3>Founder, CEO &amp; Chief Marketing Officer</h3><p>{copy.leader[0]}</p><p>{copy.leader[1]}</p></div></div></section><Prose paragraphs={copy.leader.slice(2)} /><ContactStrip /></>
}

export function Pharmaceuticals() {
  const { pharma } = copy
  return <><Feature label="Our Business" title="Domestic Pharmaceuticals" description={pharma[0]} photo="capsule"><Action slug="products">Product Portfolio</Action></Feature>
    <section className="wrap block split points"><div><Kicker>{name}</Kicker><h2>Therapeutic areas</h2><p>{pharma[1]}</p></div><Disclosures items={pharma.slice(2, 12).map(parts)} /></section><div className="tint"><Prose paragraphs={pharma.slice(12)} /></div><AreaSection /><ContactStrip /></>
}

export function Nutraceuticals() {
  const { nutrition } = copy
  return <><Feature label="Our Business" title="Domestic Nutraceuticals" description={nutrition[0]} photo="leaf"><Action slug="nutraceuticals">View Nutraceuticals</Action></Feature>
    <section className="wrap block split points"><div><Kicker>{name}</Kicker><h2>Nutraceutical Formulations</h2><p>{nutrition[1]}</p><p>{nutrition[2]}</p></div><div>{nutrition.slice(3).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div></section><ContactStrip /></>
}
