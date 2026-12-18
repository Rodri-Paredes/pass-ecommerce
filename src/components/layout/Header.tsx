import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, MapPin, Menu, ShoppingBag, UserRound } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useBranchStore } from '../../store/branchStore';
import { useCartStore } from '../../store/cartStore';
import type { Branch } from '../../types';
import AnnouncementBar from './AnnouncementBar';
import BranchSelectorModal from './BranchSelectorModal';
import MobileNav from './MobileNav';
import SearchBar from './SearchBar';
import { CHRISTMAS_MODE } from '../../config/seasonalTheme';
import { ChristmasLights, ChristmasLogoHat } from '../seasonal/ChristmasDecorations';

export default function Header() {
  const location = useLocation();
  const dark = location.pathname.startsWith('/pass-crew') || location.pathname === '/account' || location.pathname === '/gift-card';
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { selectedBranch, setSelectedBranch } = useBranchStore();
  const { getItemCount, openCart } = useCartStore();

  useEffect(() => {
    supabase.from('branches').select('id, name, address, created_at').order('name').then(({ data }) => {
      if (!data) return;
      const available = data.filter((branch) => !branch.name.toLowerCase().includes('sucre'));
      setBranches(available);
      if (selectedBranch && !available.some((branch) => branch.id === selectedBranch)) setSelectedBranch(null);
    });
  }, [selectedBranch, setSelectedBranch]);

  const branchName = useMemo(
    () => branches.find((branch) => branch.id === selectedBranch)?.name.replace(/^Sucursal\s+/i, '') || 'Todas',
    [branches, selectedBranch],
  );
  const itemCount = getItemCount();

  return (
    <>
      <header className={`sticky top-0 z-40 border-b ${dark ? 'border-white/10 bg-[#0d0d0c] text-white' : 'border-black/10 bg-white'}`}>
        <AnnouncementBar />
        <div className="pass-container grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-[72px]">
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Navegación principal">
            <Link className={`pass-link text-[11px] font-semibold uppercase tracking-[0.15em] ${dark ? 'border-white/30 text-white/75' : ''}`} to="/shop">Shop</Link>
            <Link className={`pass-link text-[11px] font-semibold uppercase tracking-[0.15em] ${dark ? 'border-white/30 text-white/75' : ''}`} to="/shop?sort=newest">New</Link>
            <Link className={`pass-link hidden text-[11px] font-semibold uppercase tracking-[0.15em] xl:block ${dark ? 'border-white/30 text-white/75' : ''}`} to="/shop?category=Hoodies">Hoodies</Link>
            <Link className={`pass-link hidden text-[11px] font-semibold uppercase tracking-[0.15em] xl:block ${dark ? 'border-white/30 text-white/75' : ''}`} to="/shop?category=Poleras">Poleras</Link>
            <Link className={`pass-link text-[11px] font-semibold uppercase tracking-[0.15em] ${dark ? 'border-white/30 text-white/75' : ''}`} to="/drops">Drops</Link>
            {CHRISTMAS_MODE && (
              <Link
                className="group inline-flex min-h-9 items-center overflow-hidden bg-[#5b1325] text-white transition-colors hover:bg-[#8f1830] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c91834]"
                to="/adviento"
                aria-label="Calendario de Adviento PASS, 24 puertas"
                aria-current={location.pathname === '/adviento' ? 'page' : undefined}
              >
                <span className="grid h-9 w-9 place-items-center border-r border-white/25 font-mono text-[11px] font-bold">24</span>
                <span className="px-3 text-[11px] font-extrabold uppercase tracking-[0.11em]">Adviento</span>
              </Link>
            )}
            <Link className="pass-link text-[11px] font-semibold uppercase tracking-[0.15em] text-champagne" to="/pass-crew">PASS Crew</Link><Link className="pass-link text-[11px] font-semibold uppercase tracking-[0.15em]" to="/gift-card">Gift Card</Link>
          </nav>
          <button type="button" onClick={() => setMobileNavOpen(true)} className="justify-self-start p-2 lg:hidden" aria-label="Abrir menú"><Menu className="h-5 w-5" /></button>
          <Link to="/" className="christmas-logo-link text-[24px] font-black leading-none tracking-[-0.07em] sm:text-[28px]" aria-label="PASS Clothing, inicio">PASS{CHRISTMAS_MODE && <ChristmasLogoHat />}</Link>
          <div className="flex items-center justify-end gap-0.5 sm:gap-2">
            <div className="relative hidden xl:block">
              <button type="button" onClick={() => setBranchMenuOpen((value) => !value)} className={`flex items-center gap-1.5 px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? 'text-white/65 hover:text-white' : 'text-black/60 hover:text-black'}`}><MapPin className="h-3.5 w-3.5" /> {branchName}</button>
              {branchMenuOpen && <><button type="button" aria-label="Cerrar selector" className="fixed inset-0 z-40 cursor-default" onClick={() => setBranchMenuOpen(false)} /><div className="absolute right-0 top-full z-50 w-56 border border-black/10 bg-white py-2 shadow-xl"><button type="button" onClick={() => { setSelectedBranch(null); setBranchMenuOpen(false); }} className="w-full px-4 py-3 text-left text-xs uppercase tracking-wider hover:bg-black hover:text-white">Todas las sucursales</button>{branches.map((branch) => <button key={branch.id} type="button" onClick={() => { setSelectedBranch(branch.id); setBranchMenuOpen(false); }} className="w-full px-4 py-3 text-left text-xs uppercase tracking-wider hover:bg-black hover:text-white">{branch.name}</button>)}</div></>}
            </div>
            <SearchBar />
            <Link to="/favorites" className={`hidden p-2 sm:block ${dark ? 'text-white' : ''}`} aria-label="Favoritos"><Heart className="h-[19px] w-[19px] stroke-[1.6]" /></Link>
            <Link to="/account" className={`hidden p-2 sm:block ${dark ? 'text-white' : ''}`} aria-label="Cuenta"><UserRound className="h-[19px] w-[19px] stroke-[1.6]" /></Link>
            <button type="button" onClick={openCart} className="relative p-2" aria-label={`Carrito, ${itemCount} productos`}><ShoppingBag className="h-5 w-5 stroke-[1.6]" />{itemCount > 0 && <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">{itemCount}</span>}</button>
          </div>
        </div>
        {CHRISTMAS_MODE && <ChristmasLights />}
      </header>
      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} onBranchClick={() => setBranchModalOpen(true)} />
      <BranchSelectorModal isOpen={branchModalOpen} onClose={() => setBranchModalOpen(false)} />
    </>
  );
}
