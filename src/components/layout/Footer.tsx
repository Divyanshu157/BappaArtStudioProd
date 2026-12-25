import { Link } from 'react-router-dom';
import { Wordmark } from './Navbar';
export default function Footer() {
  return (
    <div className="studio-foot">
      <div>
        <Wordmark />
        <p>Jaipur, Rajasthan 302001, India</p>
        <small>© {new Date().getFullYear()} Bappa Art Studio</small>
      </div>
      <div>
        <strong>Explore</strong>
        <Link to="/products">Collections</Link>
        <Link to="/faces-behind">The artisans</Link>
        <Link to="/vision-values">Vision & values</Link>
        <Link to="/testimonials">Client stories</Link>
      </div>
      <div>
        <strong>Studio services</strong>
        <Link to="/signature-crafting">Signature crafting</Link>
        <Link to="/heritage-restoration">Heritage restoration</Link>
        <Link to="/care-maintenance">Care & maintenance</Link>
        <Link to="/faq">FAQs</Link>
      </div>
      <div>
        <strong>Contact</strong>
        <a href="tel:+917665772090">+91 76657 72090</a>
        <a href="tel:+919024288366">+91 90242 88366</a>
        <a href="mailto:sharmapriyanshi584@gmail.com">
          sharmapriyanshi584@gmail.com
        </a>
        <a href="https://www.instagram.com/bappa_arts/">Instagram ↗</a>
      </div>
    </div>
  );
}
