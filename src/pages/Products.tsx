import { useSearchParams } from 'react-router-dom';
import StudioLoader from '../components/ui/StudioLoader';
import Layout from '../components/layout/Layout';
import { Gallery, useSaved } from '../components/ui/Gallery';
import { useCatalog } from '../lib/catalog';

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b(ganesh|ganpati)\b/g, 'ganesha')
    .replace(/\b(shiv|mahadev)\b/g, 'shiva')
    .replace(/\b(kanha|kanhaiya)\b/g, 'krishna')
    .replace(/(\d+)\s*(feet|ft|foot)\b/g, (_, n) => Number(n) * 12 + ' in')
    .replace(/inches\b/g, 'in');

export default function Products() {
  const [params, set] = useSearchParams();
  const list = useSaved();
  const { products, categories, loading, error, refresh } = useCatalog();
  const saved = params.has('saved'),
    category = params.get('category'),
    q = params.get('q') || '';
  function change(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    next.delete('page');
    set(next, { replace: name === 'q' });
  }
  const words = normalize(q.trim())
    .replace(/\bmarble\s+(?=moorti|murti)/g, '')
    .replace(/\b(moortis?|murtis?|statues?|idols?)\b/g, '')
    .trim()
    .split(/\s+/);
  const filtered = products.filter((p) => {
    if (
      (saved && !list.saved.includes(p.slug)) ||
      (category && category !== p.category)
    )
      return false;
    const text = normalize(
      [p.title, p.category, p.materials, p.dimensions, p.description].join(' '),
    );
    return words.every((word) => text.includes(word));
  });
  if (params.get('sort') === 'title')
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  const limit = import.meta.env.SSR
    ? filtered.length
    : 24 * Math.max(1, Number(params.get('page')) || 1);
  const heading = saved
    ? 'Saved Sculptures'
    : category || 'Marble Moorti Collection';
  return (
    <Layout>
      <div className="atelier showcase">
        <div className="collection-sky">
          <div className="wrap">
            <div className="catalog-heading">
              <h1>{heading}</h1>
              {!loading && !error && (
                <p role="status">
                  {filtered.length} {filtered.length === 1 ? 'work' : 'works'}{' '}
                  {params.size > 0 && (
                    <button className="underline ml-4" onClick={() => set({})}>
                      Reset filters
                    </button>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
        <section className="wrap gallery-block catalog">
          <div className="filters">
            <input
              type="search"
              aria-label="Search sculptures"
              placeholder="Deity, size or marble"
              value={q}
              onChange={(e) => change('q', e.target.value)}
            />
            <select
              aria-label="Deity"
              value={category || ''}
              onChange={(e) => change('category', e.target.value)}
            >
              <option value="">All deities</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              aria-label="Sort"
              value={params.get('sort') || ''}
              onChange={(e) => change('sort', e.target.value)}
            >
              <option value="">Studio order</option>
              <option value="title">Name A–Z</option>
            </select>
            <button
              aria-pressed={saved}
              onClick={() => change('saved', saved ? '' : '1')}
            >
              {saved ? 'View all' : 'Saved'} ({list.saved.length})
            </button>
          </div>
          {loading ? (
              <StudioLoader />
          ) : error ? (
            <button onClick={refresh}>Unable to load the gallery. Retry</button>
          ) : (
            <>
              {!filtered.length && (
                <p className="py-10">
                  {saved && !list.saved.length
                    ? 'Use the heart on a sculpture to save it here.'
                    : 'Try another search or ask the studio about a custom piece.'}
                </p>
              )}
              <Gallery items={filtered.slice(0, limit)} list={list} />
              {limit < filtered.length && (
                <button
                  className="studio-btn mt-8"
                  onClick={() =>
                    set({
                      ...Object.fromEntries(params),
                      page: String(limit / 24 + 1),
                    })
                  }
                >
                  Load more
                </button>
              )}
            </>
          )}
        </section>
      </div>
    </Layout>
  );
}
