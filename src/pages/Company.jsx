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
  return <><section className="tint"><div className="wrap split block profile"><img className="portrait" src="/image/team-2.jpg" alt="Rajeev Srivastava" /><div><Intro label="Management" title="Rajeev Srivastava" /><h3>Founder, CEO &amp; Chief Marketing Officer</h3><p>{copy.leader[0]}</p><p>{copy.leader[1]}</p></div></div></section><Prose paragraphs={copy.leader.slice(2)} />
    <section className="tint" aria-labelledby="monika-srivastava">
      <div className="wrap block split profile">
        <img className="portrait" src="/image/monika-srivastava.png" alt="Monika Srivastava" loading="lazy" width="797" height="1223" />
        <div><Kicker>Management</Kicker><h2 id="monika-srivastava">Monika Srivastava</h2><h3>Director</h3><p>Monika Srivastava serves as Director of Bloemed Pharmaceuticals, part of a leadership team united by a shared purpose: supporting better health and wellness.</p><p>Her role reflects the importance of thoughtful leadership, collaboration and responsible growth as Bloemed continues to build lasting relationships with the people and communities it serves.</p></div>
      </div>
    </section>
    <section className="wrap block split profile" aria-labelledby="mrigank-srivastava">
      <img className="portrait" src="/image/mrigank-srivastava.jpg" alt="Mrigank Srivastava" loading="lazy" width="784" height="768" />
      <div><Kicker>Management</Kicker><h2 id="mrigank-srivastava">Mrigank Rajeev Srivastava</h2><h3>Director Strategy</h3><p>Mrigank Srivastava serves as Director Strategy at Bloemed Pharmaceuticals. His role centres on shaping the company’s direction and connecting its long-term vision with clear priorities for growth.</p><p>With an emphasis on thoughtful planning, collaboration and adaptability, the strategy function supports Bloemed’s ambition to build lasting partnerships and respond to evolving healthcare needs.</p></div>
    </section>
    <section className="tint" aria-labelledby="ashutosh-srivastava">
      <div className="wrap block split profile">
        <img className="portrait" src="/image/ashutosh-srivastava.jpg" alt="Ashutosh Srivastava" loading="lazy" width="855" height="1085" />
        <div><Kicker>Management</Kicker><h2 id="ashutosh-srivastava">Ashutosh Srivastava</h2><h3>Director Finance</h3><p>Ashutosh Srivastava serves as Director Finance at Bloemed Pharmaceuticals. His role centres on financial planning and the responsible management of resources to support the company’s long-term goals.</p><p>With an emphasis on accountability, sound budgeting and informed decisions, the finance function provides a foundation for steady growth and supports Bloemed’s commitment to health and wellness.</p></div>
      </div>
    </section>
    <section className="wrap block split profile" aria-labelledby="raghavendra-srivastava">
      <img className="portrait" src="/image/raghavendra-srivastava.jpg" alt="Raghavendra Srivastava" loading="lazy" width="266" height="297" />
      <div><Kicker>Management</Kicker><h2 id="raghavendra-srivastava">Raghvendra Pratap Singh</h2><h3>Legal Advisor</h3><p>Raghavendra Srivastava serves as Legal Advisor to Bloemed Pharmaceuticals. His role brings a legal perspective to business decisions and supports the company’s commitment to responsible conduct.</p><p>Clear guidance, careful consideration of obligations and sound governance are central to this advisory role, helping the team build trusted relationships and plan for the future with confidence.</p></div>
    </section>
    <section className="tint" aria-labelledby="shivam-rai">
      <div className="wrap block split">
        <img className="portrait" src="/image/shivam-rai.png" alt="Shivam Rai" loading="lazy" width="1254" height="1254" style={{ width: 250, height: 250, maxWidth: '100%', objectFit: 'contain', justifySelf: 'center' }} />
        <div><Kicker>Management</Kicker><h2 id="shivam-rai">Shivam Rai</h2><h3>Tech Head</h3><p>Shivam Rai leads the technology function at Bloemed Pharmaceuticals, focusing on digital tools and systems that support everyday operations. His role connects technology with business needs to improve efficiency and support the company’s growth.</p></div>
      </div>
    </section><ContactStrip /></>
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
