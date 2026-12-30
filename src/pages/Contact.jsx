import { address, copy, map } from '../site'
import { Email, Intro, Phone } from '../components/Common'
import { Icon } from '../components/Icon'
import SubmissionForm from '../components/SubmissionForm'

export default function Contact() {
  return <><section className="tint"><div className="wrap split block forms"><div><Intro label={copy.contact[0]} title={copy.contact[1]} /><div className="contact-info"><div><Icon name="phone" /><Phone /></div><div><Icon name="mail" /><Email /></div><div><Icon name="pin" /><a href={map}>{address}</a></div></div><a className="text-link" href={map}>Open in Google Maps <Icon name="up" /></a></div><SubmissionForm /></div></section><iframe src={map + '&z=15&output=embed'} title="Bloemed office in Ahmedabad" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></>
}
