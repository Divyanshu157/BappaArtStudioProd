import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Product } from '../../data';
import { thumbnail, formatPrice } from '../../lib/catalog';

export function useSaved() {
  const [saved, set] = useState<string[]>(() => {
    try {
      const list = JSON.parse(localStorage.getItem('bappa.saved') || '[]');
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  });
  function toggle(slug: string) {
    const next = saved.includes(slug)
      ? saved.filter((v) => v !== slug)
      : [...saved, slug];
    set(next);
    try {
      localStorage.setItem('bappa.saved', JSON.stringify(next));
    } catch {
      /* Private browsing */
    }
  }
  return { saved, toggle };
}
export function Gallery({
  items,
  list,
}: {
  items: Product[];
  list: ReturnType<typeof useSaved>;
}) {
  return (
    <div className="piece-grid">
      {items.map((p) => {
        const active = list.saved.includes(p.slug);
        return (
          <article key={p.slug}>
            <Link to={'/products/' + p.slug}>
              <div className="piece-frame">
                <img loading="lazy" src={thumbnail(p)} alt={p.title} />
              </div>
              <h3>{p.title}</h3>
              <p>
                {[
                  p.dimensions,
                  p.price != null ? formatPrice(p.price) : p.materials,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </Link>
            <button
              aria-label={'Save ' + p.title}
              aria-pressed={active}
              onClick={() => list.toggle(p.slug)}
            >
              <Heart size={18} fill={active ? 'currentColor' : 'none'} />
            </button>
          </article>
        );
      })}
    </div>
  );
}
