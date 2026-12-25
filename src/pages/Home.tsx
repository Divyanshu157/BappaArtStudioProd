import { Link } from 'react-router-dom';
import StudioLoader from '../components/ui/StudioLoader';
import ReviewCarousel from '../components/sections/ReviewCarousel';
import {
  ArrowRight,
  ArrowUpRight,
  PencilRuler,
  Hammer,
  Truck,
  Instagram,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import Hero from '../components/sections/Hero';
import { Gallery, useSaved } from '../components/ui/Gallery';
import { thumbnail, useCatalog } from '../lib/catalog';

export default function Home() {
  const { products, categories, loading, error, refresh } = useCatalog();
  const list = useSaved();
  const groups = categories.map((name) => ({
    name,
    items: products.filter((p) => p.category === name),
  }));
  const favorites = [
    'ganesha-harmony',
    'radha-krishna-devotion',
    'ram-darbar',
    'saraswati-melody',
  ];
  const picks = [...products]
    .sort(
      (a, b) =>
        Number(favorites.includes(b.slug)) - Number(favorites.includes(a.slug)),
    )
    .slice(0, 4);
  return (
    <Layout>
      <div className="atelier">
        <Hero />
        <section className="wrap gallery-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">The collections</p>
              <h2 id="categories-title">Explore by Deity</h2>
            </div>
            <Link className="text-link" to="/products">
              View all sculptures <ArrowRight size={17} />
            </Link>
          </div>
          {loading && <StudioLoader />}
          {error && (
            <button onClick={refresh}>Collection unavailable. Try again</button>
          )}
          <div className="deities">
            {groups.map(({ name, items }) => (
              <Link
                key={name}
                to={'/products?category=' + encodeURIComponent(name)}
              >
                <img src={thumbnail(items[0])} alt="" loading="lazy" />
                <span>
                  {name}
                  <small>
                    {items.length} {items.length === 1 ? 'work' : 'works'}
                  </small>
                </span>
                <ArrowUpRight size={20} />
              </Link>
            ))}
          </div>
        </section>
        {!!picks.length && (
          <section className="wrap gallery-block">
            <p className="eyebrow">Selected works</p>
            <h2 id="featured-work-title">Signature Marble Murtis</h2>
            <Gallery items={picks} list={list} />
          </section>
        )}
        <section className="workshop" id="legacy-title">
          <img
            src="/media-v1/mama.webp"
            alt="Artisans carving marble at the studio"
            loading="lazy"
          />
          <div>
            <p className="eyebrow">Inside the Jaipur workshop</p>
            <h2>From stone to sculpture</h2>
            <p>
              Look closely at a fold of fabric, the curve of a hand or the
              expression in the eyes. Each detail takes shape in marble at our
              Jaipur workshop.
            </p>
            <div className="workshop-links">
              <Link className="text-link" to="/faces-behind">
                Meet the artisans <ArrowRight size={17} />
              </Link>
              <a
                className="text-link"
                href="https://www.instagram.com/bappa_arts/"
                target="_blank"
                rel="noreferrer"
              >
                <Instagram size={16} /> Studio on Instagram
              </a>
            </div>
          </div>
        </section>
        <ReviewCarousel />
        <section className="studio-benefits" id="process-title">
          <svg
            className="silk-edge"
            viewBox="0 0 1200 80"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path fill="#f7e7d5" d="M0 0H1200V18Q835 140 570 73T0 54Z" />
            <path fill="#fff" d="M0 0H1200V3Q835 126 570 59T0 40Z" />
          </svg>
          <h2>Why choose Bappa Art Studio?</h2>
          <div className="benefits-grid">
            {[
              {
                icon: PencilRuler,
                title: 'Made to fit your mandir',
                body: 'Choose the size, pose and ornaments for a marble moorti made for your space.',
                path: '/contact#commission-form',
              },
              {
                icon: Hammer,
                title: 'Hand-carved in Jaipur',
                body: 'Meet the artisans behind the carving, painted details and final polish.',
                path: '/faces-behind',
              },
              {
                icon: Truck,
                title: 'Worldwide delivery',
                body: 'Learn how we pack your sculpture in a protective wooden crate for its journey.',
                path: '/faq',
              },
            ].map(({ icon: Icon, title, body, path }) => (
              <Link to={path} key={title}>
                <Icon size={60} strokeWidth={1.25} />
                <h3>{title}</h3>
                <p>{body}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="wrap gallery-block guide">
          <p className="eyebrow">Studio guide</p>
          <h2>Choosing a marble moorti for your mandir</h2>
          <p>
            Measure the usable width and depth of the platform and the height
            below the arch. Allow space for the crown, ornaments and a separate
            pedestal. For a pair such as Radha Krishna, check the combined width
            of both figures.
          </p>
          <p>
            When requesting a custom murti, share your measurements, preferred
            pose and delivery city. Ask our Jaipur artisans to confirm the
            marble, finish and total size including the base before carving
            begins.
          </p>
          <Link className="text-link" to="/products">
            Browse the marble moorti collection <ArrowRight size={16} />
          </Link>
        </section>
        <div className="closing">
          <h2>Discuss your commission</h2>
          <Link className="studio-btn" to="/contact#commission-form">
            Request a Quote <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </Layout>
  );
}
