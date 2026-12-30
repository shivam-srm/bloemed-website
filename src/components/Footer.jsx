import { address, name } from '../site'
import { Email, Logo, MotionButton, PageLink, Phone } from './Common'
import { BusinessLinks, CompanyLinks } from './Header'
import { Icon } from './Icon'

export default function Footer() {
  return <footer><div className="wrap"><div className="footer-grid">
    <div><Logo /><p>{name} Private Limited<br />{address}</p></div>
    <div><h3>Company</h3><CompanyLinks /><PageLink slug="careers">Careers</PageLink></div>
    <div><h3>Our business</h3><BusinessLinks /><PageLink slug="products">All products</PageLink></div>
    <div><h3>Get In Touch</h3><Email /><Phone /><PageLink slug="contact">Contact us</PageLink></div>
  </div><div className="fineprint"><MotionButton /><span>© {name} Private Limited</span>
    <a href="https://www.facebook.com/profile.php?id=61556404896538">Facebook <Icon name="up" /></a>
    <a href="https://www.techwithshivam.in/" target="_blank" rel="noopener noreferrer">Designed by Shivam</a>
  </div></div></footer>
}
