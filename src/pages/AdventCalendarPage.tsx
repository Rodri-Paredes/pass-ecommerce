import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, LockKeyhole, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Product } from '../types';
import { ADVENT_OFFERS } from '../config/adventOffers';
import './AdventCalendarPage.css';

const EVENT_YEAR = 2026;
const HOLD_MS = 1100;
const DAYS = Array.from({ length: 24 }, (_, index) => index + 1);
const OPENED_DAYS_KEY = `pass-advent-opened-${EVENT_YEAR}`;
const OFFER_PRODUCT_IDS = [...new Set(Object.values(ADVENT_OFFERS).flatMap((offer) => offer ? [offer.productId] : []))];
type RevealProduct = Pick<Product, 'id' | 'name' | 'price' | 'image_url'>;

function savedOpenedDays(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(OPENED_DAYS_KEY) ?? '[]');
    return Array.isArray(value)
      ? value.filter((day): day is number => Number.isInteger(day) && day >= 1 && day <= 24)
      : [];
  } catch {
    return [];
  }
}

function unlockedThrough() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/La_Paz', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(new Date());
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value ?? 0);
  const year = part('year');
  const month = part('month');
  if (year > EVENT_YEAR) return 24;
  if (year < EVENT_YEAR || month < 12) return 0;
  return month > 12 ? 24 : Math.min(part('day'), 24);
}

export default function AdventCalendarPage() {
  const [availableDay, setAvailableDay] = useState(unlockedThrough);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [holdingDay, setHoldingDay] = useState<number | null>(null);
  const [openingDay, setOpeningDay] = useState<number | null>(null);
  const [openedDays, setOpenedDays] = useState(savedOpenedDays);
  const [productsById, setProductsById] = useState<Record<string, RevealProduct>>({});
  const [productsLoading, setProductsLoading] = useState(true);
  const holdTimeout = useRef<number | null>(null);
  const revealTimeout = useRef<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setAvailableDay(unlockedThrough()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => {
    if (holdTimeout.current !== null) window.clearTimeout(holdTimeout.current);
    if (revealTimeout.current !== null) window.clearTimeout(revealTimeout.current);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(OPENED_DAYS_KEY, JSON.stringify(openedDays));
    } catch {
      // El calendario sigue funcionando aunque el navegador no permita guardar datos locales.
    }
  }, [openedDays]);

  useEffect(() => {
    if (selectedDay !== null && selectedDay <= availableDay) {
      setOpenedDays((current) => current.includes(selectedDay) ? current : [...current, selectedDay]);
    }
  }, [selectedDay, availableDay]);

  useEffect(() => {
    if (selectedDay === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedDay(null);
    };
    window.addEventListener('keydown', escape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', escape);
      triggerRef.current?.focus();
    };
  }, [selectedDay]);

  useEffect(() => {
    if (OFFER_PRODUCT_IDS.length === 0) {
      setProductsLoading(false);
      return;
    }
    let active = true;
    void (async () => {
      try {
        const { data } = await supabase.from('products')
          .select('id, name, price, image_url')
          .in('id', OFFER_PRODUCT_IDS)
          .eq('is_visible', true);
        if (active) setProductsById(Object.fromEntries((data ?? []).map((product) => [product.id, product])));
      } catch {
        if (active) setProductsById({});
      } finally {
        if (active) setProductsLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  function cancelHold() {
    if (holdTimeout.current !== null) {
      window.clearTimeout(holdTimeout.current);
      holdTimeout.current = null;
      setHoldingDay(null);
    }
  }

  function startHold(day: number, trigger: HTMLButtonElement) {
    if (holdTimeout.current !== null || openingDay !== null || selectedDay !== null) return;
    triggerRef.current = trigger;
    setHoldingDay(day);
    holdTimeout.current = window.setTimeout(() => {
      holdTimeout.current = null;
      setHoldingDay(null);
      setOpeningDay(day);
      revealTimeout.current = window.setTimeout(() => {
        setSelectedDay(day);
        setOpeningDay(null);
        revealTimeout.current = null;
      }, 420);
    }, HOLD_MS);
  }

  function doorProps(day: number) {
    const unlocked = day <= availableDay;
    const opened = unlocked && openedDays.includes(day);
    return {
      onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
        if (unlocked && !opened && event.button === 0) startHold(day, event.currentTarget);
      },
      onPointerUp: cancelHold,
      onPointerCancel: cancelHold,
      onPointerLeave: cancelHold,
      onBlur: cancelHold,
      onContextMenu: (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault(),
      onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (unlocked && !opened && (event.key === ' ' || event.key === 'Enter')) {
          event.preventDefault();
          if (!event.repeat) startHold(day, event.currentTarget);
        }
      },
      onKeyUp: (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === ' ' || event.key === 'Enter') cancelHold();
      },
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        if (!unlocked || opened) {
          triggerRef.current = event.currentTarget;
          setSelectedDay(day);
        }
      },
    };
  }

  const featuredDay = Math.max(1, Math.min(availableDay, 24));
  const currentDay = availableDay > 0 && availableDay <= 24 ? availableDay : null;
  const selectedIsAvailable = selectedDay !== null && selectedDay <= availableDay;
  const selectedOffer = selectedIsAvailable && selectedDay !== null ? ADVENT_OFFERS[selectedDay] : null;
  const revealProduct = selectedOffer ? productsById[selectedOffer.productId] : null;
  const featuredOffer = availableDay >= featuredDay && openedDays.includes(featuredDay) ? ADVENT_OFFERS[featuredDay] : null;
  const featuredProduct = featuredOffer ? productsById[featuredOffer.productId] : null;

  return (
    <div className="advent-page">
      <section className="advent-hero">
        <div className="advent-hero-inner pass-container">
          <div className="advent-hero-copy">
            <Link to="/" className="advent-back"><ArrowLeft size={16} /> Volver a PASS</Link>
            <div className="advent-hero-main">
              <p className="advent-meta">PASS presenta / Diciembre 2026</p>
              <h1>NO ABRAS<br /><span>ANTES</span><br />DE TIEMPO.</h1>
              <p className="advent-lead">24 puertas. Una se abre cada día. Mantén presionada una puerta disponible para descubrir lo que hay detrás.</p>
              <div className="advent-count"><strong>{String(availableDay).padStart(2, '0')}</strong><span>/ 24 puertas abiertas<br />00:00 hora de Bolivia</span></div>
            </div>
          </div>
          <button
            type="button"
            className={`advent-feature ${featuredProduct ? 'is-revealed' : ''} ${holdingDay === featuredDay ? 'is-holding' : ''} ${openingDay === featuredDay ? 'is-opening' : ''}`}
            aria-label={`Día ${featuredDay} de diciembre: ${availableDay && openedDays.includes(featuredDay) ? 'abierto, ver sorpresa' : availableDay ? 'mantén presionado para abrir' : 'bloqueado'}`}
            {...doorProps(featuredDay)}
          >
            <span className="advent-feature-face">
              {featuredOffer && featuredProduct ? (
                <span className="advent-feature-reveal">
                  <span className="advent-feature-reveal-top">PASS / DICIEMBRE <span>DÍA {String(featuredDay).padStart(2, '0')}</span></span>
                  <span className="advent-feature-reveal-image"><img src={featuredProduct.image_url} alt="" /></span>
                  <span className="advent-feature-reveal-bottom"><span>{featuredProduct.name}</span><strong>Bs {featuredOffer.amountOff} menos</strong></span>
                </span>
              ) : (
                <>
                  <span className="advent-feature-top">PASS / DICIEMBRE <span>{EVENT_YEAR}</span></span>
                  <span className="advent-feature-number">{String(featuredDay).padStart(2, '0')}</span>
                  <span className="advent-feature-bottom"><span>{availableDay && openedDays.includes(featuredDay) ? 'Ver sorpresa' : availableDay ? 'Mantén para abrir' : 'Abre el 1 de diciembre'}</span><ArrowUpRight size={24} /></span>
                  <span className="advent-hold-track" aria-hidden="true"><span /></span>
                </>
              )}
            </span>
            <span className="advent-feature-behind" aria-hidden="true">PASS<br />DICIEMBRE</span>
          </button>
        </div>
        <div className="advent-tape" aria-hidden="true">PASS DICIEMBRE &nbsp;—&nbsp; 24 PUERTAS &nbsp;—&nbsp; UNA POR DÍA &nbsp;—&nbsp; PASS DICIEMBRE &nbsp;—&nbsp; 24 PUERTAS &nbsp;—&nbsp; UNA POR DÍA</div>
      </section>

      <section className="advent-calendar pass-container" aria-labelledby="advent-calendar-title">
        <div className="advent-calendar-heading">
          <div><p>Elige un día</p><h2 id="advent-calendar-title">Diciembre se abre aquí.</h2></div>
          <p>Las puertas se habilitan a medianoche, hora de Bolivia. Las fechas futuras permanecen cerradas.</p>
        </div>
        <div className="advent-grid">
          {DAYS.map((day) => {
            const unlocked = day <= availableDay;
            const opened = unlocked && openedDays.includes(day);
            const offer = opened ? ADVENT_OFFERS[day] : null;
            const product = offer ? productsById[offer.productId] : null;
            return (
              <button
                key={day}
                type="button"
                className={`advent-door ${unlocked ? 'is-unlocked' : 'is-locked'} ${day === currentDay ? 'is-today' : ''} ${offer && product ? 'is-revealed' : ''} ${holdingDay === day ? 'is-holding' : ''} ${openingDay === day ? 'is-opening' : ''}`}
                aria-label={`Día ${day} de diciembre: ${opened ? offer && product ? `${product.name}, Bs ${offer.amountOff} menos; ver detalles` : 'abierto, ver sorpresa' : unlocked ? 'mantén presionado para abrir' : 'bloqueado'}`}
                {...doorProps(day)}
              >
                <span className="advent-door-face">
                  {offer && product ? (
                    <span className="advent-door-reveal">
                      <span className="advent-door-reveal-top">Dic {String(day).padStart(2, '0')}<ArrowUpRight size={17} /></span>
                      <span className="advent-door-reveal-image"><img src={product.image_url} alt="" /></span>
                      <span className="advent-door-reveal-bottom"><strong>Bs {offer.amountOff} menos</strong><span>{product.name}</span></span>
                    </span>
                  ) : (
                    <><span className="advent-door-top">Dic {String(day).padStart(2, '0')}{unlocked ? <ArrowUpRight size={17} /> : <LockKeyhole size={15} />}</span><span className="advent-door-number">{String(day).padStart(2, '0')}</span><span className="advent-door-bottom">{opened ? 'Abierta · ver sorpresa' : day === currentDay ? 'Hoy' : unlocked ? 'Mantén para abrir' : 'Cerrada'}</span><span className="advent-hold-track" aria-hidden="true"><span /></span></>
                  )}
                </span>
                <span className="advent-door-behind" aria-hidden="true">PASS</span>
              </button>
            );
          })}
        </div>
        <p className="advent-preview-note">Las ofertas se configurarán cuando PASS anuncie el inicio. Por ahora no se generan cupones ni cambian los precios, el carrito o los puntos.</p>
      </section>

      {selectedDay !== null && (
        <div className="advent-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedDay(null); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="advent-dialog-title" className="advent-modal">
            <button ref={closeRef} type="button" onClick={() => setSelectedDay(null)} aria-label="Cerrar" className="advent-modal-close"><X size={22} /></button>
            {selectedOffer && revealProduct ? (
              <div className="advent-modal-product"><img src={revealProduct.image_url} alt={revealProduct.name} /><span>{String(selectedDay).padStart(2, '0')} / 24</span></div>
            ) : (
              <div className="advent-modal-number" aria-hidden="true">{String(selectedDay).padStart(2, '0')}</div>
            )}
            {selectedOffer ? (
              <div className="advent-modal-copy advent-modal-offer">
                <p>PASS / Diciembre 2026 / Día {String(selectedDay).padStart(2, '0')}</p>
                {productsLoading ? (
                  <h2 id="advent-dialog-title">ABRIENDO...</h2>
                ) : revealProduct ? (
                  <>
                    <h2 id="advent-dialog-title">{revealProduct.name}</h2>
                    <div className="advent-offer-stamp"><strong>Bs {selectedOffer.amountOff} menos</strong><span>Oferta de este día</span></div>
                    <p className="advent-offer-prices">Precio actual: Bs {revealProduct.price} <span>·</span> Con la oferta: Bs {Math.max(0, revealProduct.price - selectedOffer.amountOff)}</p>
                    <p className="advent-offer-disclaimer">Ejemplo visual. El descuento todavía no está activo en la tienda ni en caja.</p>
                    <Link to={`/product/${revealProduct.id}`} className="advent-offer-link">Ver la prenda <ArrowUpRight size={17} /></Link>
                  </>
                ) : (
                  <><h2 id="advent-dialog-title">SIN PRENDA.</h2><p>Esta prenda no está disponible en el catálogo ahora. Volveremos a mostrarla cuando esté lista.</p></>
                )}
              </div>
            ) : (
              <div className="advent-modal-copy"><p>PASS / Diciembre 2026</p><h2 id="advent-dialog-title">{selectedIsAvailable ? 'PUERTA ABIERTA.' : 'TODAVÍA NO.'}</h2><p>{selectedIsAvailable ? 'Esta puerta ya está disponible. Su prenda y beneficio se anunciarán pronto.' : `La puerta ${selectedDay} se abre el ${selectedDay} de diciembre a las 00:00, hora de Bolivia.`}</p><button type="button" onClick={() => setSelectedDay(null)}>Volver al calendario <ArrowUpRight size={17} /></button></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
