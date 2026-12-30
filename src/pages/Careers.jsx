import { copy } from '../site'
import { Intro, Photo } from '../components/Common'
import SubmissionForm from '../components/SubmissionForm'

export default function Careers() {
  const { careers } = copy
  return <section className="tint"><div className="wrap split block forms"><div><Intro label={careers[0]} title={careers[1]} description={careers[2]} /><div className="benefits">{[3, 5, 7].map(i => <article key={i}><h3>{careers[i]}</h3><p>{careers[i + 1]}</p></article>)}</div><Photo type="lab" /></div><SubmissionForm jobs /></div></section>
}
