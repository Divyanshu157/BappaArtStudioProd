import Contact from '../src/pages/Contact';
import SignatureCrafting from '../src/pages/SignatureCrafting';
import HeritageRestoration from '../src/pages/HeritageRestoration';
import CareMaintenance from '../src/pages/CareMaintenance';
import FacesBehind from '../src/pages/FacesBehind';
import VisionValues from '../src/pages/VisionValues';
import WhyWeExist from '../src/pages/WhyWeExist';
import WhereWereGoing from '../src/pages/WhereWereGoing';
import Testimonials from '../src/pages/Testimonials';
import FAQ from '../src/pages/FAQ';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import { PRODUCTS } from '../src/data';
import { snapshot, loadProducts, loadRemoved } from '../src/lib/catalog';
import { configured } from '../src/lib/media';
import Metadata, { pages, site } from '../src/components/Metadata';
import Home from '../src/pages/Home';
import Products from '../src/pages/Products';
import ProductDetails from '../src/pages/ProductDetails';

const secondary: Record<string, React.ComponentType> = {
  '/contact': Contact,
  '/signature-crafting': SignatureCrafting,
  '/heritage-restoration': HeritageRestoration,
  '/care-maintenance': CareMaintenance,
  '/faces-behind': FacesBehind,
  '/vision-values': VisionValues,
  '/why-we-exist': WhyWeExist,
  '/where-were-going': WhereWereGoing,
  '/testimonials': Testimonials,
  '/faq': FAQ,
};
export async function generate() {
  let catalog = PRODUCTS;
  if (configured) {
    const signal = AbortSignal.timeout(30000);
    const [rows, hidden] = await Promise.all([
      loadProducts(signal),
      loadRemoved(signal),
    ]);
    catalog = [...rows, ...PRODUCTS.filter((p) => !hidden?.has(Number(p.id)))];
  }
  snapshot.products = catalog;
  const entries = new Map(catalog.map((p) => ['/products/' + p.slug, p]));
  return [...Object.keys(pages), ...entries.keys()].map((path) => {
    const product = entries.get(path);
    if (!/^\/[a-z0-9/-]*$/i.test(path)) throw Error('Invalid public path');
    const metadata = renderToStaticMarkup(
      <Metadata path={path} product={product} />,
    ).replace(/<(title|link|meta|script)\b/g, '<$1 data-prerender=""');
    const Page = secondary[path];
    const content =
      path === '/' ? (
        <Home />
      ) : path === '/products' ? (
        <Products />
      ) : product ? (
        <ProductDetails />
      ) : (
        <Page />
      );
    const body = content
      ? renderToStaticMarkup(
          <StaticRouter location={path}>
            <Routes>
              <Route
                path={product ? '/products/:slug' : path}
                element={content}
              />
            </Routes>
          </StaticRouter>,
        ).replace(
          /<title>.*?<\/title>|<meta [^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">.*?<\/script>/gs,
          '',
        )
      : '';
    return { path, url: site + path, metadata, body };
  });
}
