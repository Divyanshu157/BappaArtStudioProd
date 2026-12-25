import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Procession from './Procession';
import {
  Heart,
  Menu,
  Search,
  X,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';

const studio = [
  ['Meet the artisans', 'faces-behind'],
  ['Vision & values', 'vision-values'],
  ['Our purpose', 'why-we-exist'],
  ['Our future', 'where-were-going'],
  ['Heritage restoration', 'heritage-restoration'],
  ['Care & maintenance', 'care-maintenance'],
  ['Client stories', 'testimonials'],
  ['FAQs', 'faq'],
];

export function Wordmark() {
  const id = useId();
  return (
    <Link className="wordmark" to="/" aria-label="Bappa Art Studio home">
      <svg aria-hidden="true" className="brand-filters" width="0" height="0">
        <defs>
          <filter id={id + '-ink'} colorInterpolationFilters="sRGB">
            {/* Isolate the original dark drawing from the orange fill. */}
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.9 0 0 2.38 0"
            />
            <feMorphology operator="dilate" radius="1" result="lines" />
            <feFlood floodColor="currentColor" />
            <feComposite in2="lines" operator="in" />
          </filter>
          <filter id={id + '-type'}>
            <feMorphology
              in="SourceAlpha"
              operator="erode"
              radius="2"
              result="inside"
            />
            <feComposite
              in="SourceAlpha"
              in2="inside"
              operator="out"
              result="edges"
            />
            <feFlood floodColor="currentColor" />
            <feComposite in2="edges" operator="in" />
          </filter>
        </defs>
      </svg>
      <span aria-hidden="true" className="brand-art">
        <img
          className="brand-type"
          style={{ filter: 'url(#' + id + '-type)' }}
          src="/media-v1/logo.webp"
          alt=""
          width="320"
          height="320"
        />
        <img
          className="brand-ink"
          style={{ filter: 'url(#' + id + '-ink)' }}
          src="/media-v1/logo.webp"
          alt=""
          width="320"
          height="320"
        />
      </span>
    </Link>
  );
}
export default function Navbar(_: { transparent?: boolean }) {
  const [open, setOpen] = useState('');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 16);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, []);
  const bar = useRef<HTMLDivElement>(null);
  const location = useLocation();
  useEffect(() => setOpen(''), [location]);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!bar.current?.contains(e.target as Node)) setOpen('');
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  const toggle = (name: string) => setOpen(open === name ? '' : name);
  return (
    <div
      ref={bar}
      className={scrolled ? 'studio-nav is-scrolled' : 'studio-nav'}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          bar.current
            ?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')
            ?.focus();
          setOpen('');
        }
      }}
    >
      <Wordmark />
      <Procession />
      <nav aria-label="Main" className="wide-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/products">Collections</NavLink>
        <NavLink to="/signature-crafting">Our Craft</NavLink>
        <button
          aria-expanded={open === 'studio'}
          onClick={() => toggle('studio')}
        >
          The Studio <ChevronDown size={14} />
        </button>
        {open === 'studio' && (
          <div className="studio-pop">
            {studio.map(([name, url]) => (
              <Link key={url} to={'/' + url}>
                {name}
              </Link>
            ))}
          </div>
        )}
        <Link to="/contact">Contact</Link>
      </nav>
      <div className="nav-actions">
        <button
          aria-label="Search sculptures"
          aria-expanded={open === 'search'}
          onClick={() => toggle('search')}
        >
          <Search size={21} />
        </button>
        <Link to="/products?saved=1" aria-label="Saved sculptures">
          <Heart size={21} />
        </Link>
        <Link className="studio-btn" to="/contact#commission-form">
          Request a Quote <ArrowUpRight size={16} />
        </Link>
        <button
          className="compact-menu"
          aria-label="Menu"
          aria-expanded={open === 'menu'}
          onClick={() => toggle('menu')}
        >
          {open === 'menu' ? <X /> : <Menu />}
        </button>
      </div>
      {open === 'search' && (
        <form className="studio-pop" action="/products" role="search">
          <input
            autoFocus
            required
            name="q"
            aria-label="Search collection"
            placeholder="Search by deity, size or marble"
          />
          <button>
            Search <Search size={17} />
          </button>
        </form>
      )}
      {open === 'menu' && (
        <nav className="studio-pop">
          <Link to="/products">Collections</Link>
          <Link to="/signature-crafting">Our Craft</Link>
          <Link to="/contact">Contact & enquiries</Link>
          {studio.map(([name, url]) => (
            <Link key={url} to={'/' + url}>
              {name}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
