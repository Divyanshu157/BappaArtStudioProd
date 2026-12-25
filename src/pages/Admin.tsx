import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { createClient } from '@supabase/supabase-js';
import { bucket, configured, url, key } from '../lib/media';
import type { Product } from '../data';
import { useCatalog, thumbnail, formatPrice } from '../lib/catalog';
import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, ImagePlus, LayoutGrid, List,
  LockKeyhole, LogOut, PackageOpen, Plus, RefreshCw, RotateCcw, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import './Admin.css';
import { encode } from '../lib/encode';

const db = configured ? createClient(url, key, {auth:{flowType:'pkce'}}) : null;

const wrap = 'max-w-[1264px] mx-auto px-4 sm:px-7 lg:px-10';
const primary = 'inline-flex items-center justify-center gap-2 min-h-12 rounded-xl bg-[#ffb53d] px-5 text-sm font-bold text-stone-950 shadow-sm hover:bg-[#ffbf55]';
const secondary = 'min-h-12 rounded-xl border border-stone-300 px-4 text-sm font-semibold hover:bg-stone-50';
const iconButton = 'inline-flex min-w-11 min-h-11 shrink-0 items-center justify-center rounded-[10px] hover:bg-stone-100';
const control = 'min-w-0 min-h-12 rounded-xl bg-white border border-stone-300 shadow-xs text-base sm:text-sm font-normal placeholder:text-stone-500';
const input = control + ' block mt-1.5 px-3 py-3 w-full';

export default function Admin() {
  const [access, setAccess] = useState(configured ? 'checking' : 'offline');
  const [refresh, setRefresh] = useState(0);
  const [email, setEmail] = useState('');
  useEffect(() => {
    if (!db) return;
    let version = 0;
    let activeUser = '';
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      const current = ++version;
      setEmail(session?.user.email || '');
      if (!session) {
        activeUser = '';
        setAccess('checking');
        fetch(url + '/auth/v1/settings', { headers: { apikey: key }, signal: AbortSignal.timeout(10000) })
          .then(response => {
            if (!response.ok) throw Error('Sign-in unavailable');
            return response.json();
          })
          .then(settings => {
            if (current === version) setAccess(settings.external?.google ? 'login' : 'offline');
          })
          .catch(() => { if (current === version) setAccess('error'); });
        return;
      }
      // A focus event can repeat SIGNED_IN. Preserve an unfinished form.
      if (activeUser !== session.user.id) setAccess('checking');
      activeUser = session.user.id;
      // Check after the auth callback has released the session lock.
      setTimeout(async () => {
        if (current !== version) return;
        const { data, error } = await db.rpc('is_studio_admin');
        if (current === version) setAccess(error ? 'error' : data === true ? 'admin' : 'denied');
      }, 0);
    });
    return () => { version++; data.subscription.unsubscribe(); };
  }, [refresh]);

  useEffect(() => {
    if (!configured || access !== 'offline') return;
    const checkAgain = () => setRefresh(previous => previous + 1);
    window.addEventListener('focus', checkAgain);
    return () => window.removeEventListener('focus', checkAgain);
  }, [access]);

  async function login() {
    const {error} = await db.auth.signInWithOAuth({provider:'google', options:{
      redirectTo:location.origin + '/admin', queryParams:{prompt:'select_account'}
    }});
    if (error) setAccess('error');
  }
  return <main className="studio-admin min-h-dvh bg-[#f8f7f4] text-[#25241f]">
    <Helmet><title>Product catalog | Bappa Art Studio</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <header className="bg-[#20211f] text-white">
      <div className={wrap + ' flex min-h-16 sm:min-h-20 items-center justify-between gap-2'}>
        <Link to="/" className="flex items-center gap-2.5 sm:gap-3">
          <svg viewBox="0 0 48 44" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" className="w-9 sm:w-11 text-[#f8bd5e]">
            <path d="M24 35C10 22 19 10 24 4c5 6 14 18 0 31Z"/>
            <path d="M24 35C11 34 6 21 7 12c5 1 8 3 10 6m7 17c13-1 18-14 17-23-5 1-8 3-10 6"/>
            <path d="M24 35C11 40 4 31 2 23l8 2m14 10c13 5 20-4 22-12l-8 2M16 40h16"/>
          </svg>
          <span className="font-serif text-lg sm:text-2xl leading-tight tracking-tight">Bappa Art Studio</span>
          <span className="hidden sm:block border-l border-white/20 ml-2 pl-5 uppercase text-[11px] font-semibold tracking-[.18em] text-[#f5c878]">Admin</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-5">
          <Link to="/products" aria-label="View gallery" title="View gallery" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm hover:text-amber-300">
            <span className="hidden sm:inline">View gallery</span><ArrowUpRight size={18}/>
          </Link>
          {email && <div className="flex items-center sm:gap-4 sm:border-l border-white/20 sm:pl-5">
            <span className="hidden md:block max-w-56 truncate text-sm text-stone-300" title={email}>{email}</span>
            <button className="inline-flex items-center justify-center gap-2 min-h-11 min-w-11 text-sm hover:text-amber-300" aria-label={'Sign out of ' + email} title={'Sign out of ' + email}
              onClick={() => db.auth.signOut({scope:'local'})}><LogOut size={18}/><span className="hidden lg:inline">Sign out</span></button>
          </div>}
        </div>
      </div>
    </header>
    {access === 'admin' ? <Workspace key={email}/> :
      <section className="px-5 py-12 sm:py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-stone-200 bg-white p-7 sm:p-10 shadow-sm text-center space-y-5">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-amber-50 text-amber-800"><LockKeyhole size={24}/></div>
          <h1 className="font-serif text-3xl">Studio access</h1>
          {access === 'offline' && <><p>Google sign-in is not enabled yet.</p>
            {configured && <button className={primary} onClick={() => setRefresh(previous => previous + 1)}>Check again</button>}</>}
          {access === 'checking' && <p role="status">Checking access…</p>}
          {access === 'login' && <><p className="text-stone-600">Use your approved Google account to manage the studio catalog.</p>
            <button className={primary + ' w-full'} onClick={login}>Sign in with Google <ArrowRight size={18}/></button></>}
          {access === 'denied' && <p role="alert">This account has no studio access. Sign out to switch accounts.</p>}
          {access === 'error' && <p role="alert">Unable to verify access. <button className="underline" onClick={() => location.reload()}>Retry</button></p>}
        </div>
      </section>}
  </main>;
}

type Catalog = ReturnType<typeof useCatalog>;

function Workspace() {
  const catalog = useCatalog();
  const editor = useRef<HTMLDialogElement>(null);
  const [published, setPublished] = useState('');
  const [reset, setReset] = useState(0);
  return <div className={wrap + ' py-6 sm:py-10 lg:py-12'}>
    <div className="flex flex-wrap justify-between gap-4 items-center mb-6 sm:mb-9">
      <div>
        <h1 className="font-serif text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-tight leading-tight">Product catalog</h1>
        <p className="mt-1.5 text-sm text-stone-600">
          {catalog.loading ? 'Updating catalog…' : catalog.error ? 'Catalog unavailable' :
            <>{catalog.products.length} published · {catalog.categories.length} {catalog.categories.length === 1 ? 'category' : 'categories'}</>}
        </p>
      </div>
      <button className={primary + ' max-[460px]:w-full'} onClick={() => editor.current?.showModal()}>
        <Plus size={20} /> Add product
      </button>
    </div>
    <Publish editor={editor} catalog={catalog} onPublished={slug => {
      setPublished(slug);
      setReset(n => n + 1);
      catalog.refresh();
      editor.current?.close();
    }}/>
    {published && <div role="status" className="mb-4 flex flex-wrap items-center gap-3 bg-emerald-50 text-emerald-900 rounded-xl px-4 py-2">
      <CheckCircle2 size={19}/> Product published.
      <Link className="underline" to={'/products/' + published}>View product</Link>
      <button className={iconButton + ' ml-auto'} aria-label="Dismiss" onClick={() => setPublished('')}><X size={18}/></button>
    </div>}
    <ManageProducts catalog={catalog} reset={reset} onChanged={() => setPublished('')}/>
  </div>;
}

function Publish({editor, catalog, onPublished}: {
  editor: React.RefObject<HTMLDialogElement | null>;
  catalog: Catalog;
  onPublished: (slug: string) => void;
}) {
  const [newCategory, setNewCategory] = useState(false);
  const [fileName, setFileName] = useState('');
  const { choices: categories } = catalog;
  const [added, setAdded] = useState<string[]>([]);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => () => {if (preview) URL.revokeObjectURL(preview)}, [preview]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (name:string) => String(fields.get(name) || '').trim();
    const title = value('title'), dimensions = value('dimensions');
    const name = value('category').replace(/\s+/g,' ');
    const category = [...categories,...added].find(item => item.toLowerCase() === name.toLowerCase()) || name;

    if (!title || !dimensions || !category || category.toLowerCase() === 'all')
      return setMessage('Enter a title, size and category. All is reserved for the gallery.');
    setBusy(true);
    const uploaded: string[] = [];
    try {
      setMessage('Preparing WebP photos…');
      const photos = await encode(fields.get('photo') as File);
      const id = crypto.randomUUID();
      setMessage('Uploading photos…');
      for (const [index, photo] of photos.entries()) {
        const path = 'uploads/' + id + (index ? '-small' : '') + '.webp';
        const {error} = await db.storage.from(bucket).upload(path,photo,{contentType:'image/webp',cacheControl:'31536000'});
        if (error) throw error;
        uploaded.push(path);
      }
      const {error} = await db.from('products').insert({
        id, title, dimensions, category, price:Number(value('price')), description:value('description')
      });
      if (error) throw error;
      setAdded(prev => [...new Set([...prev,category])]);
      form.reset();
      setPreview('');
      setNewCategory(false);
      setMessage('');
      setFileName('');
      onPublished('art-' + id);
    } catch (error) {
      setMessage('Publish failed. ' + (error?.message || 'Check your connection and try again.'));
      if (uploaded.length) await db.storage.from(bucket).remove(uploaded);
    } finally {setBusy(false)}
  }

  return <dialog ref={editor} aria-labelledby="editor-title" onCancel={e => {if (busy) e.preventDefault()}}
    className="studio-modal w-[min(100%,760px)] max-sm:mt-auto max-sm:mb-0 max-sm:rounded-b-none">
    <form onSubmit={submit} className="flex flex-col max-h-[94dvh]">
      <div className="flex shrink-0 items-center justify-between px-5 py-3 sm:px-7 sm:py-5 border-b border-stone-200">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold" id="editor-title">Add product</h2>
        <button type="button" className={iconButton} aria-label="Close form" disabled={busy} onClick={() => editor.current?.close()}><X size={21}/></button>
      </div>
      <div className="overflow-y-auto overscroll-contain min-h-0">
        <fieldset disabled={busy} className="min-w-0 grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-5 md:gap-7 p-5 sm:p-7 text-sm font-semibold">
          <div className="min-w-0">
            <label className="block">Product photo
              <span className="relative mt-2 flex flex-col items-center justify-center text-center overflow-hidden rounded-2xl border border-dashed border-stone-400 bg-stone-50 hover:border-amber-600 focus-within:ring-2 focus-within:ring-amber-500 p-3 h-40 md:h-72 cursor-pointer">
                <input required type="file" name="photo" accept="image/jpeg,image/png,image/webp"
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10" onChange={e => {
                    const file = e.target.files?.[0];
                    setPreview(file ? URL.createObjectURL(file) : '');
                    setFileName(file?.name || '');
                    setMessage('');
                  }} />
                {preview ? <>
                  <img className="absolute inset-0 w-full h-full object-contain" src={preview} alt="Selected sculpture"/>
                  <span className="absolute bottom-3 bg-white rounded-full px-4 py-2 shadow-sm">Change photo</span>
                </> : <>
                  <span className="rounded-full bg-[#fceacb] text-amber-900 p-3 mb-2"><ImagePlus size={22}/></span>
                  Choose photo
                  <span className="font-normal text-xs text-stone-500 mt-1.5">JPEG, PNG or WebP · Max 20 MB</span>
                </>}
              </span>
            </label>
            {fileName && <p className="mt-2 text-xs text-stone-600 font-normal break-all">{fileName}</p>}
          </div>
          <div className="grid gap-4 min-w-0">
            <label>Product name<input required className={input} name="title" placeholder="e.g. Divine Ganesha" maxLength={100}/></label>
            <div>
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <label htmlFor="product-category">Category</label>
                <button type="button" className="text-amber-800 underline underline-offset-4 py-2" onClick={() => setNewCategory(v => !v)}>
                  {newCategory ? 'Choose existing' : '+ New category'}
                </button>
              </div>
              {newCategory ? <input required id="product-category" name="category" maxLength={50} className={input} placeholder="Type a new category" /> :
                <select required id="product-category" className={input} name="category" defaultValue="">
                  <option value="" disabled>Select category</option>
                  {[...new Set([...categories,...added])].map(c => <option key={c}>{c}</option>)}
                </select>}
            </div>
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4">
              <label>Size<input required className={input} name="dimensions" maxLength={80} placeholder="24 × 12 in"/></label>
              <label>Price (₹)<input required className={input} type="number" inputMode="decimal" min="0.01" max="9999999999.99" step="0.01" name="price" placeholder="12,500" /></label>
            </div>
            <label>Description <span className="text-stone-500 font-normal">(optional)</span>
              <textarea name="description" className={input} maxLength={1500} rows={3} placeholder="Material, finish and other details" /></label>
          </div>
        </fieldset>
      </div>
      <div className="studio-actions shrink-0 border-t border-stone-200">
        {message && <p role="status" className={'text-sm mb-2 break-words ' + (busy ? '' : 'text-red-800')}>{message}</p>}
        <div className="flex items-center justify-end gap-3">
          <button type="button" className={secondary} disabled={busy} onClick={() => editor.current?.close()}>Close</button>
          <button className={primary + ' max-sm:flex-1'} disabled={busy} type="submit">{busy ? 'Publishing…' : 'Publish product'}</button>
        </div>
      </div>
    </form>
  </dialog>;
}

// Delete the listing first. Storage policies reject deletion while it is published.
async function removePhotos(id: string) {
  const paths = ['uploads/' + id + '.webp', 'uploads/' + id + '-small.webp'];
  const {error} = await db.storage.from(bucket).remove(paths);
  if (error) throw error;
  // Storage can return success for rows silently excluded by its policies.
  const {data, error: checkError} = await db.storage.from(bucket).list('uploads', {search:id});
  if (checkError || data?.some(file => paths.includes('uploads/' + file.name)))
    throw Error('Image removal not confirmed');
}

function ManageProducts({catalog, reset, onChanged}: {catalog: Catalog; reset: number; onChanged: () => void}) {
  const [category, setCategory] = useState('');
  const [compact, setCompact] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const confirmation = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (selected) confirmation.current?.showModal();
  }, [selected]);
  const {products, removed, canManage, loading, error, refresh} = catalog;
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [retryId, setRetryId] = useState('');
  const [showRemoved, setShowRemoved] = useState(false);
  const search = query.toLowerCase().trim();
  async function cleanup(id: string) {
    setBusy(true);
    try {
      await removePhotos(id);
      setRetryId('');
      setNotice('Product and both photos deleted.');
    } catch {
      setRetryId(id);
      setNotice('Listing deleted. Photo removal could not be confirmed.');
    } finally {
      setBusy(false);
    }
  }

  async function change(product: Product) {
    if (busy || loading || error || !canManage) return;
    const original = typeof product.id === 'number';
    setBusy(true);
    setNotice('');
    try {
      const operation = original
        ? showRemoved
          ? db.from('removed_collection').delete().eq('id', product.id)
          : db.from('removed_collection').insert({id: product.id})
        : db.from('products').delete().eq('id', product.id);
      const {data, error} = await operation.select('id').single();
      if (error || data?.id !== product.id) throw Error('Catalog change not confirmed');
      onChanged();
      if (typeof product.id === 'string') await cleanup(product.id);
      else setNotice(product.title + (showRemoved ? ' restored.' : ' removed from the gallery.'));
    } catch {
      setNotice('Could not confirm the change. Check the refreshed list and try again.');
    } finally {
      refresh();
      setBusy(false);
    }
  }

  const list = showRemoved ? removed : products;
  const options = [...new Set(list.map(p => p.category).filter(Boolean))];
  const filter = options.includes(category) ? category : '';
  const items = list.filter(p => (!filter || p.category === filter) &&
    [p.title, p.category, p.dimensions].some(text => text?.toLowerCase().includes(search)));
  const clear = () => {setQuery(''); setCategory('')};
  useEffect(() => {
    setShowRemoved(false);
    setCategory('');
    setQuery('');
    setNotice('');
  }, [reset]);

  return <section aria-label="Manage products">
    <div className="flex justify-between gap-2 items-center border-b border-stone-300">
      <div className="flex gap-4 sm:gap-8">
        {[false,true].map(hidden => <button key={String(hidden)} aria-pressed={showRemoved === hidden}
          className={'flex items-center gap-1.5 sm:gap-2 py-3 min-h-12 border-b-[3px] -mb-px text-sm sm:text-base font-semibold ' +
            (showRemoved === hidden ? 'border-amber-500' : 'border-transparent text-stone-500 hover:text-stone-900')}
          onClick={() => {setShowRemoved(hidden); clear()}}>
          {hidden ? 'Removed' : 'Published'}
          <span className={'px-2 py-0.5 rounded-full text-xs tabular-nums ' + (showRemoved === hidden ? 'bg-[#ffe7bb] text-amber-950' : 'bg-stone-200 text-stone-600')}>
            {hidden ? removed.length : products.length}
          </span>
        </button>)}
      </div>
      <button className={iconButton + ' gap-2 text-sm text-stone-600 sm:px-3'} aria-label="Refresh catalog" disabled={busy || loading} onClick={refresh}>
        <RefreshCw size={17} className={loading ? 'animate-spin' : ''}/><span className="hidden sm:inline">Refresh</span>
      </button>
    </div>
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 my-5 sm:my-6">
      <label className="relative w-full sm:flex-1 sm:max-w-md">
        <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-stone-500" size={18}/>
        <input type="search" aria-label="Search products" placeholder="Search by name, category or size"
          className={control + ' w-full pl-11 pr-3'} value={query} onChange={event => setQuery(event.target.value)}/>
      </label>
      <label className="flex-1 sm:flex-none min-w-0 sm:w-48 relative">
        <SlidersHorizontal size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
        <select aria-label="Filter by category" className={control + ' w-full appearance-none pl-10 pr-9 truncate'} value={filter} onChange={event => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {options.map(name => <option key={name}>{name}</option>)}
        </select>
        <ChevronDown size={17} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
      </label>
      <div className="ml-auto flex bg-white border border-stone-200 rounded-xl p-0.5 shadow-xs">
        {[false,true].map(row => <button key={String(row)} aria-pressed={row === compact} aria-label={row ? 'List view' : 'Grid view'}
          className={iconButton + (row === compact ? ' bg-stone-800 text-white hover:bg-stone-700!' : ' text-stone-500')}
          onClick={() => setCompact(row)}>{row ? <List size={20}/> : <LayoutGrid size={18}/>}</button>)}
      </div>
    </div>
    {showRemoved && <p className="mb-4 text-sm text-stone-600">Only original collection products can be restored. Uploaded products are permanently deleted.</p>}
    {(notice || retryId) && <div role="status" className="flex items-center flex-wrap gap-3 bg-white border border-stone-200 rounded-xl px-4 py-2 mb-4 text-sm">
      {notice}
      {retryId && <button className="underline" disabled={busy} onClick={() => cleanup(retryId)}>Retry photo removal</button>}
      {!retryId && <button className={iconButton + ' ml-auto'} aria-label="Dismiss" onClick={() => setNotice('')}><X size={18}/></button>}
    </div>}
    {loading ? <div role="status" className="py-20 text-center text-stone-500">Loading products…</div>
      : error ? <p role="alert">Unable to load the catalog. Please refresh.</p>
      : !canManage ? <p role="alert">Product management is unavailable. Check the Supabase setup.</p>
      : !items.length ? <div className="text-center rounded-2xl border border-dashed border-stone-300 bg-white p-8 sm:p-16">
          <PackageOpen size={32} className="mx-auto mb-4 text-stone-400"/>
          <h2 className="text-xl">{search || filter ? 'No matching products' : showRemoved ? 'No removed products' : 'No published products'}</h2>
          {(search || filter) && <button className="underline py-3" onClick={clear}>Clear filters</button>}
        </div>
      : <ul className={compact ? 'rounded-2xl divide-y divide-stone-200 border border-stone-200 bg-white' :
        'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6'}>
        {items.map(p => <li key={p.id} className={compact ? 'flex items-center gap-3 p-3 sm:px-5 sm:gap-5' :
          'relative min-w-0 overflow-hidden rounded-2xl bg-white border border-stone-200 shadow-[0_2px_5px_#30271908] transition-shadow hover:shadow-md'}>
          <img alt="" loading="lazy" src={thumbnail(p)} className={'object-cover bg-stone-100 object-[50%_28%] ' +
            (compact ? 'w-14 h-16 sm:w-16 sm:h-18 rounded-lg shrink-0' : 'w-full aspect-[4/5] sm:aspect-[5/4]')}/>
          <div className={compact ? 'flex-1 min-w-0 sm:flex sm:items-center sm:gap-3' : 'p-3 sm:p-4'}>
            <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              <p className="uppercase text-[10px] sm:text-[11px] text-[#906019] font-bold tracking-[.13em]">{p.category}</p>
              <h3 className="font-serif text-[17px] sm:text-xl font-semibold leading-tight mt-1">{p.title}</h3>
            </div>
            <div className={'text-xs sm:text-sm text-stone-600 [overflow-wrap:anywhere] ' + (compact ? 'sm:text-right sm:max-w-[40%]' : 'mt-2')}>
              <p className="mt-1">{p.dimensions}</p>
              {p.price != null && <p className="font-semibold text-stone-900 mt-1">{formatPrice(p.price)}</p>}
            </div>
          </div>
          <button type="button" title={showRemoved ? 'Restore product' : 'Delete product'}
            aria-label={(showRemoved ? 'Restore ' : 'Delete ') + p.title}
            className={iconButton + ' ' + (compact ? '' : 'absolute right-2 top-2 shadow-sm bg-white/95 ') +
              (showRemoved ? 'text-green-800 hover:bg-green-50!' : 'text-stone-700 hover:text-red-800 hover:bg-red-50!')}
            disabled={busy || !!retryId} onClick={() => {setSelected(p)}}>
            {showRemoved ? <RotateCcw size={18}/> : <Trash2 size={18}/>}
          </button>
        </li>)}
      </ul>}
    <dialog ref={confirmation} onClose={() => setSelected(null)} aria-labelledby="confirm-title" className="studio-modal w-[min(92%,420px)] p-6">
      {selected && <>
        <h2 className="text-2xl font-semibold" id="confirm-title">{showRemoved ? 'Restore product?' : 'Delete product?'}</h2>
        <div className="flex gap-3 items-center py-5">
          <img alt="" src={thumbnail(selected)} className="w-16 h-20 rounded-lg object-cover"/>
          <div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-semibold">{selected.title}</p>
            <p className="text-sm text-stone-600">{selected.category} · {selected.dimensions}</p></div>
        </div>
        <p className="text-stone-600 text-sm leading-relaxed">{showRemoved ? 'This product will be visible in the gallery again.'
          : typeof selected.id === 'number' ? 'The listing will leave the gallery. Its photos stay saved and you can restore it from Removed.'
          : 'This permanently deletes the listing and both photos. You cannot undo this.'}</p>
        <div className="flex justify-end gap-3 mt-6">
          <button className={secondary} onClick={() => confirmation.current?.close()}>Cancel</button>
          <button className={showRemoved ? primary : 'px-5 rounded-xl font-semibold text-sm bg-red-700 text-white hover:bg-red-800'}
            onClick={() => {confirmation.current?.close(); change(selected)}}>{showRemoved ? 'Restore' : 'Delete'}</button>
        </div>
      </>}
    </dialog>
  </section>;
}
