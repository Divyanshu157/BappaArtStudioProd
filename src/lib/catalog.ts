import { useState, useEffect, useCallback } from 'react';
import { PRODUCTS, type Product } from '../data';
import { categories } from './categories';
import { configured, key, storage, url } from './media';

export const thumbnail = (product: Product) => product.imageUrl.replace(/\.webp$/, '-small.webp');
export const formatPrice = (price: number) =>
  price.toLocaleString('en-IN', {style:'currency', currency:'INR', minimumFractionDigits:0});

interface Row {
  id: string;
  title: string;
  category: string;
  dimensions: string;
  price: number;
  description: string;
}

export async function loadProducts(signal: AbortSignal) {
  const rows: Row[] = [];
  for (;;) {
    const response = await fetch(url + '/rest/v1/products?select=id,title,category,dimensions,price,description&order=created_at.desc,id.desc&limit=100&offset=' + rows.length,
      { headers: {apikey:key}, signal, cache:'no-store' });
    if (!response.ok) throw Error('Gallery unavailable');
    const batch: Row[] = await response.json();
    rows.push(...batch);
    if (batch.length < 100) break;
  }
  return rows.map(row => ({
    ...row, slug: 'art-' + row.id, imageUrl: storage + 'uploads/' + row.id + '.webp',
    description: row.description || [row.title, row.category, row.dimensions].join(' · ')
  }));
}

export async function loadRemoved(signal: AbortSignal) {
  const response = await fetch(url + '/rest/v1/removed_collection?select=id', {
    headers: {apikey:key}, signal, cache:'no-store'
  });
  // Projects that have not yet installed the deletion migration remain readable.
  if (response.status === 404) return null;
  if (!response.ok) throw Error('Cannot check original collection');
  const rows: {id:number}[] = await response.json();
  return new Set(rows.map(row => row.id));
}

export const snapshot: {products?:Product[]} = {};
export function useCatalog() {
  const [products, setProducts] = useState<Product[]>(snapshot.products ?? (configured ? [] : PRODUCTS));
  const [removed, setRemoved] = useState<Product[]>([]);
  const [canManage, setCanManage] = useState(false);
  const [loading, setLoading] = useState(configured && !snapshot.products);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion(current => current + 1), []);
  useEffect(() => {
    if (!configured) return;
    let active = true;
    setLoading(true);
    setError(false);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    Promise.all([loadProducts(controller.signal), loadRemoved(controller.signal)])
      .then(([rows, hidden]) => {
        if (!active) return;
        const isRemoved = (p: Product) => hidden?.has(Number(p.id));
        setCanManage(hidden !== null);
        setRemoved(PRODUCTS.filter(isRemoved));
        setProducts([...rows, ...PRODUCTS.filter(p => !isRemoved(p))]);
      })
      .catch(() => { if (active) setError(true); })
      .finally(() => { clearTimeout(timer); if (active) setLoading(false); });
    return () => {active = false; clearTimeout(timer); controller.abort()};
  }, [version]);
  const populated = new Set(products.map(p => p.category).filter(Boolean));
  const choices = [...new Set([...categories, ...populated])];
  return { products, removed, canManage, refresh, loading, error, choices, categories: choices.filter(c => populated.has(c)) };
}
