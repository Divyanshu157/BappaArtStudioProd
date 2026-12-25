import { useRef, useState } from 'react';
import StudioLoader from '../components/ui/StudioLoader';
import { Link, useParams } from 'react-router-dom';
import { Heart, Share2, X, ZoomIn, MessageCircle } from 'lucide-react';
import Layout from '../components/layout/Layout';
import { Gallery, useSaved } from '../components/ui/Gallery';
import { formatPrice, useCatalog } from '../lib/catalog';
import type { Product } from '../data';

export default function ProductDetails() {
  const { slug } = useParams();
  const { products, error, loading, refresh } = useCatalog();
  const list = useSaved();
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState('');
  const [zoom, setZoom] = useState(false);
  const product = products.find((p) => p.slug === slug);
  if (!product)
    return (
      <Layout>
        <div className="atelier py-32 text-center">
          {loading ? (
            <StudioLoader />
          ) : error ? (
            <button onClick={refresh}>Unable to load the gallery. Retry</button>
          ) : (
            <>
              Artwork unavailable.{' '}
              <Link className="underline" to="/products">
                Browse all sculptures
              </Link>
            </>
          )}
        </div>
      </Layout>
    );
  const rank = (p: Product) =>
    Number(p.category === product.category) * 4 +
    Number(!!p.materials && p.materials === product.materials) * 2 +
    Number(!!p.dimensions && p.dimensions === product.dimensions);
  const related = products
    .filter((p) => p.slug !== slug)
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, 4);
  const active = list.saved.includes(product.slug);
  const url = 'https://www.bappaartstudio.com/products/' + product.slug;

  async function share() {
    try {
      if (navigator.share)
        await navigator.share({ title: product?.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setStatus('Link copied');
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setStatus(url);
    }
  }
  return (
    <Layout product={product}>
      <div className="atelier sculpture-page">
        <div className="wrap">
          <nav className="py-6" aria-label="Breadcrumb">
            <Link to="/products">Collections</Link> /{' '}
            <Link
              to={
                '/products?category=' +
                encodeURIComponent(product.category || '')
              }
            >
              {product.category}
            </Link>{' '}
            / {product.title}
          </nav>
          <div className="detail-view">
            <button
              aria-label="Enlarge sculpture"
              onClick={() => {
                setZoom(false);
                dialog.current?.showModal();
              }}
            >
              <img
                fetchPriority="high"
                src={product.imageUrl}
                alt={product.title}
              />
              <ZoomIn />
            </button>
            <div>
              <p className="eyebrow">Bappa Art Studio · Jaipur</p>
              <h1>{product.title}</h1>
              {product.price != null && <h3>{formatPrice(product.price)}</h3>}
              <p className="my-6">{product.description}</p>
              <dl>
                {[
                  ['Dimensions', product.dimensions],
                  ['Marble', product.materials],
                  ['Year', product.year],
                  ['Reference', product.id],
                ].map(
                  ([key, value]) =>
                    value != null && (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{value}</dd>
                      </div>
                    ),
                )}
              </dl>
              <div className="detail-actions">
                <Link
                  className="studio-btn"
                  to={
                    '/contact?product=' +
                    encodeURIComponent(product.title) +
                    '#commission-form'
                  }
                >
                  Request a Quote
                </Link>
                <a
                  className="text-link"
                  href={
                    'https://wa.me/917665772090?text=' +
                    encodeURIComponent(
                      'I would like to enquire about ' +
                        product.title +
                        ' ' +
                        url,
                    )
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={18} /> WhatsApp
                </a>
              </div>
              <div className="detail-actions">
                <button
                  aria-pressed={active}
                  onClick={() => list.toggle(product.slug)}
                >
                  <Heart size={18} fill={active ? 'currentColor' : 'none'} />{' '}
                  {active ? 'Saved' : 'Save'}
                </button>
                <button onClick={share}>
                  <Share2 size={18} /> Share
                </button>
              </div>
              <p role="status" className="break-all">
                {status}
              </p>
              {product.story && (
                <details>
                  <summary>About the sculpture</summary>
                  {product.story}
                  <ul>
                    {product.features?.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </details>
              )}
              <details>
                <summary>Customization & delivery</summary>Include the size you
                need and your delivery city in your quote request. The studio
                can discuss finishes, packing and delivery with you.{' '}
                <Link className="underline" to="/faq">
                  Read FAQs
                </Link>
              </details>
            </div>
          </div>
          <dialog className="viewer" ref={dialog} aria-label={product.title}>
            <button
              className="zoom-close"
              aria-label="Close image"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <button
              className={zoom ? 'magnified' : ''}
              aria-label="Toggle zoom"
              onClick={() => setZoom(!zoom)}
            >
              <img src={product.imageUrl} alt={product.title} />
            </button>
          </dialog>
          {!!related.length && (
            <section className="gallery-block">
              <h2>Related sculptures</h2>
              <Gallery list={list} items={related} />
            </section>
          )}
        </div>
      </div>
    </Layout>
  );
}
