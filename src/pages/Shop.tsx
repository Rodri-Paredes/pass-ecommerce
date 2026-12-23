import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductFilters from '../components/product/ProductFilters';
import { EMPTY_FILTERS, type FilterFacets, type ShopFilters } from '../components/product/productFilterTypes';
import ProductGrid from '../components/product/ProductGrid';
import { supabase } from '../lib/supabase';
import { CATEGORIES } from '../types';

export default function Shop() {
  const [showArchivePromo, setShowArchivePromo] = useState(() => Date.now() < Date.parse('2026-12-31T04:00:00Z'));
  useEffect(() => {
    const remaining = Date.parse('2026-12-31T04:00:00Z') - Date.now();
    if (remaining <= 0) { setShowArchivePromo(false); return; }
    const timer = window.setTimeout(() => setShowArchivePromo(false), remaining);
    return () => window.clearTimeout(timer);
  }, []);

  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<ShopFilters>(EMPTY_FILTERS);
  const [facets, setFacets] = useState<FilterFacets>({ sizes: [], colors: [], fits: [], styles: [] });
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';

  useEffect(() => {
    Promise.all([supabase.from('products').select('color, fit, product_style').eq('is_visible', true), supabase.from('product_variants').select('size, product:products!inner(is_visible)').eq('product.is_visible', true)]).then(([products, variants]) => {
      const unique = (values: (string | null | undefined)[]) => [...new Set(values.filter(Boolean) as string[])].sort();
      setFacets({ colors: unique((products.data || []).map((item) => item.color)), fits: unique((products.data || []).map((item) => item.fit)), styles: unique((products.data || []).map((item) => item.product_style)), sizes: unique((variants.data || []).map((item) => item.size?.trim().toUpperCase())) });
    });
  }, []);

  const activeFilters = useMemo(() => [...filters.sizes, ...filters.colors, ...filters.fits, ...filters.styles].length + (filters.availableOnly ? 1 : 0) + (filters.price.min > 0 || filters.price.max < 10000 ? 1 : 0), [filters]);
  const setCategory = (next: string) => { const params = new URLSearchParams(searchParams); if (next) params.set('category', next); else params.delete('category'); setSearchParams(params); };

  return <main className="min-h-screen pb-20"><div className="pass-container pb-7 pt-10 sm:pb-10 sm:pt-16"><p className="pass-kicker">PASS Clothing</p><h1 className="pass-heading mt-2 text-5xl sm:text-7xl">{search ? `Resultados: “${search}”` : category || 'Shop all'}</h1>{showArchivePromo && <Link to="/pass-off" className="mt-7 flex flex-col gap-3 bg-[#8b152b] px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7"><span><strong className="block text-2xl font-black uppercase tracking-[-.04em] sm:text-3xl">30% OFF en prendas seleccionadas</strong><span className="mt-1 block text-xs text-white/85">Poleras seleccionadas de 2025 y hoodies y buzos antiguos seleccionados · Hasta el 30 de diciembre</span></span><span className="text-[10px] font-bold uppercase tracking-[.16em] underline underline-offset-4">Ver ofertas →</span></Link>}</div><div className="border-y border-black/10"><div className="pass-container flex gap-6 overflow-x-auto py-4 scrollbar-hide"><button type="button" onClick={() => setCategory('')} className={`whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.16em] ${!category ? 'underline underline-offset-8' : 'text-black/45'}`}>Todo</button>{CATEGORIES.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.16em] ${category === item ? 'underline underline-offset-8' : 'text-black/45'}`}>{item}</button>)}</div></div><div className="pass-container"><ProductFilters value={filters} facets={facets} sortBy={sortBy} onChange={setFilters} onSortChange={setSortBy} mobileOpen={mobileFiltersOpen} setMobileOpen={setMobileFiltersOpen} />{activeFilters > 0 && <div className="flex items-center gap-3 py-4"><span className="text-[10px] uppercase tracking-wider text-black/45">{activeFilters} filtros activos</span><button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="text-[10px] font-bold uppercase underline">Limpiar filtros</button></div>}<div className="pt-6 sm:pt-9"><ProductGrid category={category} searchQuery={search} filters={filters} sortBy={sortBy} /></div></div></main>;
}
