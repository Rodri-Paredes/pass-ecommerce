import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowUpRight, LockKeyhole } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { DAY_NINE_CAMPAIGN_READY, DAY_NINE_KEY, isDayNinePreview } from '../config/adventDayNine';
import { ADVENT_DAY_EIGHT_KEY, AFTERNOON_DROP_ID, ADVENT_DAY_SEVEN_KEY, ADVENT_PROMO_EVENT, AFTER_HOURS_DROP_ID } from '../lib/adventAfterHours';
import './AdventCalendarPage.css';

const DAYS = Array.from({ length: 24 }, (_, index) => index + 1);
const OPENED_DAY_FOUR_KEY = 'pass-advent-2026-day-04-opened';
const archiveKey = (day: number) => `pass-advent-2026-day-${String(day).padStart(2, '0')}-opened`;
const isArchiveDay = (day: number) => (day >= 18 && day <= 22) || day === 24;

function wasOpened(key: string) {
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function getAdventDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/La_Paz', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const day = Number(parts.find((part) => part.type === 'day')?.value);
  if (year !== 2026 || month !== 12) return year > 2026 ? 25 : 0;
  return day;
}

export default function AdventTeaserPage() {
  const { search } = useLocation();
  const [now, setNow] = useState(() => new Date());
  const actualDay = getAdventDay(now);
  const preview = isDayNinePreview(search, now);
  const adventDay = preview ? 9 : actualDay;
  const [dayFourOpened, setDayFourOpened] = useState(() => wasOpened(OPENED_DAY_FOUR_KEY));
  const [daySevenOpened, setDaySevenOpened] = useState(() => wasOpened(ADVENT_DAY_SEVEN_KEY));
  const [dayEightOpened, setDayEightOpened] = useState(() => wasOpened(ADVENT_DAY_EIGHT_KEY));
  const [dayNineOpened, setDayNineOpened] = useState(() => wasOpened(DAY_NINE_KEY));
  const [archiveOpened, setArchiveOpened] = useState<Record<number, boolean>>(() => Object.fromEntries([18, 19, 20, 21, 22, 24].map(day => [day, wasOpened(archiveKey(day))])));
  const [previewOpened, setPreviewOpened] = useState(false);
  const [celebrationDay, setCelebrationDay] = useState<number | null>(null);
  const celebrationTimer = useRef<number | null>(null);
  const [spinningDay, setSpinningDay] = useState<number | null>(null);
  const revealTimer = useRef<number | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => {
      window.clearInterval(timer);
      if (celebrationTimer.current !== null) window.clearTimeout(celebrationTimer.current);
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    };
  }, []);
  const doublePointsToday = adventDay === 4;
  const dayFourAvailable = adventDay >= 4;
  const doublePointsRevealed = dayFourAvailable && dayFourOpened;
  const afterHoursToday = adventDay === 7;
  const daySevenAvailable = adventDay >= 7;
  const afterHoursRevealed = daySevenAvailable && daySevenOpened;
  const afternoonToday = adventDay === 8;
  const dayEightAvailable = adventDay >= 8;
  const afternoonRevealed = dayEightAvailable && dayEightOpened;
  const dayNineAvailable = preview || (DAY_NINE_CAMPAIGN_READY && adventDay >= 9);
  const extraPointsToday = dayNineAvailable && adventDay === 9;
  const extraPointsRevealed = dayNineAvailable && (preview ? previewOpened : dayNineOpened);
  const archiveToday = isArchiveDay(adventDay);
  const futureFinal = adventDay === 23;
  const featuredDay = archiveToday || futureFinal ? adventDay : dayNineAvailable ? 9 : dayEightAvailable ? 8 : daySevenAvailable ? 7 : 4;
  const featuredOpened = archiveToday ? !!archiveOpened[featuredDay] : futureFinal ? false : featuredDay === 9 ? extraPointsRevealed : featuredDay === 8 ? afternoonRevealed : featuredDay === 7 ? afterHoursRevealed : doublePointsRevealed;
  const featuredAvailable = archiveToday ? true : futureFinal ? false : featuredDay === 9 ? dayNineAvailable : featuredDay === 8 ? dayEightAvailable : featuredDay === 7 ? daySevenAvailable : dayFourAvailable;
  const featuredSpinning = spinningDay === featuredDay;

  function revealDay(day: number) {
    if (isArchiveDay(day)) setArchiveOpened(prev => ({ ...prev, [day]: true }));
    else if (day === 4) setDayFourOpened(true);
    else if (day === 7) setDaySevenOpened(true);
    else if (day === 8) setDayEightOpened(true);
    else if (preview) setPreviewOpened(true);
    else setDayNineOpened(true);
    setCelebrationDay(day);
    if (celebrationTimer.current !== null) window.clearTimeout(celebrationTimer.current);
    celebrationTimer.current = window.setTimeout(() => setCelebrationDay(null), 2200);
    setSpinningDay(null);
    revealTimer.current = null;
    try {
      if (preview) return;
      window.localStorage.setItem(isArchiveDay(day) ? archiveKey(day) : day === 4 ? OPENED_DAY_FOUR_KEY : day === 7 ? ADVENT_DAY_SEVEN_KEY : day === 8 ? ADVENT_DAY_EIGHT_KEY : DAY_NINE_KEY, 'true');
      if (day === 7 || day === 8) window.dispatchEvent(new Event(ADVENT_PROMO_EVENT));
    } catch {
      // La puerta sigue funcionando aunque el navegador no permita guardar el estado.
    }
  }

  function openDay(day: number) {
    if (![4, 7, 8, 9, 18, 19, 20, 21, 22, 24].includes(day) || (day === 9 && !dayNineAvailable) || adventDay < day || (isArchiveDay(day) ? archiveOpened[day] : day === 4 ? dayFourOpened : day === 7 ? daySevenOpened : day === 8 ? dayEightOpened : preview ? previewOpened : dayNineOpened) || spinningDay !== null || celebrationDay !== null) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealDay(day);
      return;
    }
    setSpinningDay(day);
    revealTimer.current = window.setTimeout(() => revealDay(day), 1050);
  }

  return (
    <div className="advent-page advent-page-teaser">
      {(spinningDay !== null || celebrationDay !== null) && createPortal(
        <div className="advent-celebration" role="status" aria-live="polite">
          <div className="advent-celebration-backdrop" />
          <div className={`advent-celebration-card ${spinningDay !== null ? 'is-spinning' : 'is-revealed'}`}>
            <small>PASS / ADVIENTO</small>
            <strong style={celebrationDay === 9 && spinningDay === null ? { fontSize: 'clamp(2.5rem,9vw,4rem)', lineHeight: 1, letterSpacing: 0 } : undefined}>{spinningDay !== null ? String(spinningDay).padStart(2, '0') : celebrationDay !== null && isArchiveDay(celebrationDay) ? celebrationDay === 24 ? '−20%' : '−15%'  : celebrationDay === 9 ? <>PUNTOS<br />EXTRA</> : celebrationDay === 8 ? '−20%' : celebrationDay === 7 ? '−10%' : 'x2'}</strong>
            <span>{spinningDay !== null ? 'ABRIENDO TU SORPRESA…' : celebrationDay !== null && isArchiveDay(celebrationDay) ? (celebrationDay === 24 ? adventDay === 24 : adventDay >= 18 && adventDay <= 22) ? celebrationDay === 24 ? 'HOODIES / POLERAS' : 'DROPS ANTERIORES' : 'PROMOCIÓN FINALIZADA' : celebrationDay === 9 ? extraPointsToday ? 'PUNTOS EXTRA / HOY' : '09 DIC / FINALIZÓ' : celebrationDay === 8 ? afternoonToday ? 'AFTERNOON 726 / HOY' : '08 DIC / FINALIZÓ' : celebrationDay === 7 ? afterHoursToday ? 'AFTER HOURS / HOY' : '07 DIC / FINALIZÓ' : doublePointsToday ? 'PUNTOS DOBLES / HOY' : '04 DIC / FINALIZÓ'}</span>
          </div>
          {celebrationDay !== null && <div className="advent-confetti" aria-hidden="true">{Array.from({ length: 48 }, (_, index) => <i key={index} style={{ '--confetti-x': `${(index * 37 % 100) - 50}vw`, '--confetti-y': `${(index * 23 % 70) - 45}vh`, '--confetti-rotation': `${index * 137}deg`, '--confetti-color': ['#f0cb75', '#c91834', '#ffffff', '#42bba0'][index % 4], '--confetti-delay': `${index % 6 * 35}ms` } as CSSProperties} />)}</div>}
        </div>, document.body
      )}
      <section className="advent-hero">
        <div className="advent-hero-inner pass-container">
          <div className="advent-hero-copy">
            <Link to="/" className="advent-back"><ArrowLeft size={16} /> Volver a PASS</Link>
            <div className="advent-hero-main" aria-live="polite">
              <p className="advent-meta">PASS presenta / Diciembre 2026</p>
              {archiveToday ? (
                featuredOpened ? adventDay === 24 ? <>
                  <h1>NAVIDAD<br /><span>EN PASS.</span></h1>
                  <p className="advent-lead">20% en hoodies y 10% en poleras seleccionadas. Hasta el 30 de diciembre.</p>
                  <div className="advent-code"><span>Adviento PASS</span><strong>−20% / −10%</strong></div>
                  <p className="advent-promo-note">El 10% no incluye poleras de PA.PASS.NOEL ni HEAVY WEIGHT EDITION. Poleras de drops de 2025: 2x1, combina modelos y tallas de esos drops; pagas la de mayor precio. El 2x1 no se acumula con el 10%. Solicítalo al asesor por WhatsApp o en tienda.</p>
                  <Link className="advent-points-link" to="/pass-off">Ver prendas con descuento <ArrowUpRight size={17} /></Link>
                </> : <>
                  <h1>LOS DROPS<br /><span>VUELVEN.</span></h1>
                  <p className="advent-lead">15% en drops anteriores a HEAVY WEIGHT EDITION y 10% en LOVE HURTS. Válido hasta el martes 22 de diciembre.</p>
                  <div className="advent-code"><span>Adviento PASS / drops anteriores</span><strong>−15%</strong></div>
                  <Link className="advent-points-link" to="/pass-off">Ver prendas con descuento <ArrowUpRight size={17} /></Link>
                  <p className="advent-promo-note">15% en drops anteriores a HEAVY WEIGHT EDITION y 10% en LOVE HURTS. No incluye HEAVY WEIGHT EDITION ni PA.PASS.NOEL. Hasta el 22 de diciembre a las 23:59 en Bolivia. El domingo la tienda está cerrada.</p>
                </> : <>
                  <h1>HOY SE ABRE<br /><span>LA {String(adventDay).padStart(2, '0')}.</span></h1>
                  <p className="advent-lead">Abre la puerta de hoy y descubre la sorpresa que preparamos para ti.</p>
                  <div className="advent-count"><strong>{String(adventDay).padStart(2, '0')}</strong><span>de diciembre<br />una puerta por descubrir</span></div>
                </>
              ) : futureFinal ? <>
                <h1>LA SORPRESA<br /><span>CONTINÚA.</span></h1>
                <p className="advent-lead">Estamos preparando algo especial para el cierre de Adviento. Vuelve pronto.</p>
                <div className="advent-count"><strong>{String(adventDay).padStart(2, '0')}</strong><span>de diciembre<br />sorpresa por revelar</span></div>
              </> : extraPointsToday ? (
                <>
                  {extraPointsRevealed ? <>
                    <h1>TU COMPRA<br /><span>SUMA MÁS.</span></h1>
                    <p className="advent-lead">Gana puntos extra según tu compra. Cada compra vinculada a tu cuenta PASS suma más puntos, sin compra mínima.</p>
                    <div className="advent-code"><span>Puerta 09 / beneficio desbloqueado</span><strong>PUNTOS EXTRA</strong></div>
                    <Link className="advent-points-link" to="/account">Ver mis puntos <ArrowUpRight size={17} /></Link>
                    <p className="advent-promo-note">Obtén un 50% adicional sobre los puntos de tu compra. Válido el 9 de diciembre hasta medianoche, hora de Bolivia; el bono de bienvenida no se multiplica.</p>
                  </> : <>
                    <h1>HOY SE ABRE<br /><span>LA 09.</span></h1>
                    <p className="advent-lead">Tu próxima compra tiene una sorpresa. Abre la puerta 09 para descubrirla.</p>
                    <div className="advent-count"><strong>09</strong><span>de diciembre<br />una puerta por descubrir</span></div>
                  </>}
                </>
              ) : afternoonToday ? (
                <>
                  {afternoonRevealed ? <>
                    <h1>AFTERNOON<br /><span>−20% HOY.</span></h1>
                    <p className="advent-lead">Solo hoy, 8 de diciembre: 20% de descuento en prendas Afternoon 726. El beneficio ya está activo para ti.</p>
                    <div className="advent-code"><span>Puerta 08 / beneficio desbloqueado</span><strong>−20% ACTIVO</strong></div>
                    <Link className="advent-points-link" to={`/drops/${AFTERNOON_DROP_ID}`}>Ver Afternoon 726 <ArrowUpRight size={17} /></Link>
                    <p className="advent-promo-note">El descuento se aplica en los precios y en tu carrito. Válido hasta medianoche, hora de Bolivia.</p>
                  </> : <>
                    <h1>HOY SE ABRE<br /><span>LA 08.</span></h1>
                    <p className="advent-lead">La sorpresa de hoy está lista. Abre la puerta 08 para descubrirla.</p>
                    <div className="advent-count"><strong>08</strong><span>de diciembre<br />una puerta por descubrir</span></div>
                  </>}
                </>
              ) : afterHoursToday && !afterHoursRevealed ? (
                <>
                  <h1>HOY SE ABRE<br /><span>LA 07.</span></h1>
                  <p className="advent-lead">Hay una sorpresa para After Hours. Abre la puerta 07 para descubrirla.</p>
                  <div className="advent-count"><strong>07</strong><span>de diciembre<br />una puerta por descubrir</span></div>
                </>
              ) : afterHoursToday && afterHoursRevealed ? (
                <>
                  <h1>AFTER HOURS<br /><span>−10% HOY.</span></h1>
                  <p className="advent-lead">Solo hoy, 7 de diciembre: 10% de descuento en prendas After Hours. Ya se activó automáticamente en esta web para ti.</p>
                  <div className="advent-code"><span>Puerta 07 / beneficio desbloqueado</span><strong>−10% ACTIVO</strong></div>
                  <Link className="advent-points-link" to={`/drops/${AFTER_HOURS_DROP_ID}`}>Ver After Hours <ArrowUpRight size={17} /></Link>
                  <p className="advent-promo-note">Verás el precio rebajado en las prendas After Hours y en el carrito. No afecta otros drops ni el ERP. Termina a medianoche, hora de Bolivia.</p>
                </>
              ) : doublePointsToday && !doublePointsRevealed ? (
                <>
                  <h1>HOY SE ABRE<br /><span>LA 04.</span></h1>
                  <p className="advent-lead">La puerta de hoy ya está lista. Tócala para descubrir lo que PASS preparó para este 4 de diciembre.</p>
                  <div className="advent-count"><strong>04</strong><span>de diciembre<br />una puerta por descubrir</span></div>
                </>
              ) : doublePointsToday ? (
                <>
                  <h1>HOY SUMAS<br /><span>EL DOBLE.</span></h1>
                  <p className="advent-lead">La puerta 04 está abierta: tus compras de hoy vinculadas a tu cuenta PASS suman puntos x2. Solo hasta medianoche, hora de Bolivia.</p>
                  <div className="advent-count"><strong>x2</strong><span>puntos en compras de hoy<br />4 de diciembre · hora de Bolivia</span></div>
                  <Link className="advent-points-link" to="/account">Ver mis puntos <ArrowUpRight size={17} /></Link>
                </>
              ) : (
                <>
                  <h1>NO ABRAS<br /><span>ANTES</span><br />DE TIEMPO.</h1>
                  <p className="advent-lead">{dayNineAvailable ? extraPointsRevealed ? 'La puerta 09 ya se abrió. Su beneficio terminó; las próximas sorpresas siguen bajo llave.' : 'La puerta 09 ya puede abrirse. Las próximas sorpresas siguen bajo llave.' : dayEightAvailable ? afternoonRevealed ? 'La puerta 08 ya se abrió. Su beneficio terminó; las próximas sorpresas siguen bajo llave.' : 'La puerta 08 ya puede abrirse. Las próximas sorpresas siguen bajo llave.' : afterHoursRevealed ? 'La puerta 07 ya se abrió. Su beneficio terminó; las próximas sorpresas siguen bajo llave.' : daySevenAvailable ? 'La puerta 07 ya puede abrirse. Las próximas sorpresas siguen bajo llave.' : doublePointsRevealed ? 'La puerta 04 ya se abrió. Las próximas sorpresas siguen bajo llave.' : dayFourAvailable ? 'La puerta 04 ya puede abrirse. Las próximas sorpresas siguen bajo llave.' : 'Hay algo detrás de cada puerta. Por ahora, todas permanecen selladas.'}</p>
                  <div className="advent-count"><strong>24</strong><span>puertas en el calendario<br />sin adelantos de lo que viene</span></div>
                </>
              )}
            </div>
          </div>
          <button type="button" className={`advent-feature advent-feature-teaser ${featuredAvailable ? 'advent-feature-available' : ''} ${featuredOpened ? 'advent-feature-double is-opening' : ''} ${featuredDay >= 7 ? 'advent-feature-after-hours' : ''}`} onClick={() => openDay(featuredDay)} disabled={!featuredAvailable || featuredSpinning || featuredOpened} aria-label={featuredSpinning ? `Abriendo puerta ${featuredDay} de Adviento` : featuredOpened ? `Puerta ${featuredDay} abierta` : featuredAvailable ? `Abrir puerta ${featuredDay} de Adviento` : `Puerta ${featuredDay} todavía cerrada`}>
            <span className="advent-feature-face">
              <span className="advent-feature-top">PASS / DICIEMBRE <span>2026</span></span>
              <span className="advent-feature-number">{featuredAvailable || futureFinal ? String(featuredDay).padStart(2, '0') : '?'}</span>
              <span className="advent-feature-bottom"><span>{featuredAvailable ? featuredOpened ? 'PUERTA ABIERTA' : featuredSpinning ? 'ABRIENDO...' : 'TOCA PARA ABRIR' : 'NO ABRIR TODAVÍA'}</span>{featuredAvailable ? <ArrowUpRight size={22} /> : <LockKeyhole size={22} />}</span>
            </span>
            <span className="advent-feature-behind">{featuredOpened ? isArchiveDay(featuredDay) ? <><strong style={{fontSize: "clamp(2.5rem,6vw,4.5rem)"}}>{featuredDay === 24 ? '−20%' : '−15%'}</strong><small>{featuredDay === 24 ? 'HOODIES / POLERAS' : 'DROPS ANTERIORES'}</small></> : featuredDay === 9 ? <><strong style={{ fontSize: 'clamp(3rem,8vw,6rem)', lineHeight: 1, letterSpacing: 0 }}>PUNTOS<br />EXTRA</strong><small>{extraPointsToday ? 'PUNTOS EXTRA / HOY' : '09 DIC / FINALIZÓ'}</small></> : featuredDay === 8 ? <><strong>−20%</strong><small>{afternoonToday ? 'AFTERNOON 726 / HOY' : '08 DIC / FINALIZÓ'}</small></> : featuredDay === 7 ? <><strong>−10%</strong><small>{afterHoursToday ? 'AFTER HOURS / HOY' : '07 DIC / FINALIZÓ'}</small></> : <><strong>x2</strong><small>{doublePointsToday ? 'PUNTOS HOY' : '04 DIC / FINALIZÓ'}</small></> : <>PASS<br />DICIEMBRE</>}</span>
          </button>
        </div>
        <div className="advent-tape" aria-hidden="true">{archiveToday ? adventDay === 24 ? 'NAVIDAD PASS  —  20% EN HOODIES  —  10% EN POLERAS SELECCIONADAS' : '18 AL 22 DICIEMBRE  —  15% EN DROPS ANTERIORES  —  PASS ADVIENTO' : futureFinal ? 'PASS ADVIENTO  —  SORPRESA POR REVELAR' : extraPointsToday ? extraPointsRevealed ? '09 DICIEMBRE  —  PUNTOS EXTRA  —  SEGÚN TU COMPRA' : '09 DICIEMBRE  —  UNA PUERTA POR ABRIR' : afternoonToday ? afternoonRevealed ? '08 DICIEMBRE  —  AFTERNOON 726  —  SOLO HOY' : '08 DICIEMBRE  —  UNA PUERTA POR ABRIR' : afterHoursToday ? afterHoursRevealed ? '07 DICIEMBRE  —  AFTER HOURS  —  SOLO HOY  —  07 DICIEMBRE  —  AFTER HOURS  —  SOLO HOY' : '07 DICIEMBRE  —  UNA PUERTA POR ABRIR  —  07 DICIEMBRE  —  UNA PUERTA POR ABRIR' : doublePointsToday ? doublePointsRevealed ? '04 DICIEMBRE  —  PUNTOS X2  —  SOLO HOY  —  04 DICIEMBRE  —  PUNTOS X2  —  SOLO HOY' : '04 DICIEMBRE  —  UNA PUERTA POR ABRIR  —  04 DICIEMBRE  —  UNA PUERTA POR ABRIR' : 'PASS DICIEMBRE  —  24 PUERTAS  —  SIN SPOILERS  —  PASS DICIEMBRE  —  24 PUERTAS  —  SIN SPOILERS'}</div>
      </section>

      <section className="advent-calendar pass-container" aria-labelledby="advent-calendar-title">
        <div className="advent-calendar-heading">
          <div><p>El calendario de PASS</p><h2 id="advent-calendar-title">{archiveToday ? featuredOpened ? `La ${String(adventDay).padStart(2, '0')} está abierta.` : `La ${String(adventDay).padStart(2, '0')} te espera.` : futureFinal ? 'Una sorpresa está en camino.' : dayNineAvailable ? extraPointsRevealed ? 'La 09 está abierta.' : 'La 09 te espera.' : dayEightAvailable ? afternoonRevealed ? 'La 08 está abierta.' : 'La 08 te espera.' : afterHoursToday ? afterHoursRevealed ? 'La 07 está abierta.' : 'La 07 te espera.' : daySevenAvailable ? 'La 07 está abierta.' : doublePointsRevealed ? 'La 04 está abierta.' : dayFourAvailable ? 'La 04 te espera.' : 'Todavía bajo llave.'}</h2></div>
          <p>{archiveToday && featuredOpened ? adventDay === 24 ? '20% en hoodies y 10% en poleras seleccionadas; consulta el 2x1 de poleras de 2025 con tu asesor.' : '15% en drops anteriores a HEAVY WEIGHT EDITION y 10% en LOVE HURTS, hasta el martes 22.' : archiveToday ? 'Abre la puerta de hoy para descubrir el beneficio.' : extraPointsToday && extraPointsRevealed ? 'Hoy ganas puntos extra según tu compra, sin compra mínima. Vincula tu compra a tu cuenta PASS.' : afternoonToday && afternoonRevealed ? 'El 20% se refleja automáticamente en los precios de Afternoon 726 y en tu carrito. Válido hasta medianoche, hora de Bolivia.' : afterHoursToday && afterHoursRevealed ? 'El 10% se refleja automáticamente en los precios del drop y en tu carrito. Válido hasta medianoche, hora de Bolivia.' : doublePointsRevealed && doublePointsToday ? 'Hoy tus compras vinculadas a PASS suman puntos x2. El regalo de bienvenida no se duplica.' : 'Las próximas puertas siguen cerradas. Cada beneficio se anuncia cuando llega su día.'}</p>
        </div>
        <div className="advent-grid">
          {DAYS.map((day) => {
            const isDayFour = day === 4 && dayFourAvailable;
            const isDaySeven = day === 7 && daySevenAvailable;
            const isDayEight = day === 8 && dayEightAvailable;
            const isDayNine = day === 9 && dayNineAvailable;
            const isArchive = isArchiveDay(day) && adventDay >= day;
            const isActive = isDayFour || isDaySeven || isDayEight || isDayNine || isArchive;
            const isOpened = isArchive ? !!archiveOpened[day] : isDayFour ? doublePointsRevealed : isDaySeven ? afterHoursRevealed : isDayEight ? afternoonRevealed : isDayNine ? extraPointsRevealed : false;
            const isSpinning = spinningDay === day;
            const face = <>
              <span className="advent-door-face">
                <span className="advent-door-top">Dic {String(day).padStart(2, '0')}{isActive ? <ArrowUpRight size={15} /> : <LockKeyhole size={15} />}</span>
                <span className="advent-door-number" style={(isDayNine || isArchive) && isOpened ? { fontSize: 'clamp(1.2rem,2.5vw,2.2rem)', lineHeight: 1, letterSpacing: 0 } : undefined}>{isArchive && isOpened ? day === 24 ? '−20%' : '−15%'  : isDayFour && isOpened ? 'x2' : isDaySeven && isOpened ? '−10%' : isDayEight && isOpened ? '−20%' : isDayNine && isOpened ? <>PUNTOS<br />EXTRA</> : String(day).padStart(2, '0')}</span>
                <span className="advent-door-bottom">{isActive ? isOpened ? isArchive ? (day === 24 ? adventDay === 24 : adventDay >= 18 && adventDay <= 22) ? day === 24 ? 'Navidad en PASS' : '15% en drops anteriores' : 'Finalizó' : day === adventDay ? day === 9 ? 'Puntos extra hoy' : day === 8 ? 'Afternoon 726 hoy' : day === 7 ? 'After Hours hoy' : 'Puntos dobles hoy' : 'Finalizó' : isSpinning ? 'Abriendo...' : 'Toca para abrir' : 'Sellada'}</span>
              </span>
              {!isActive && <span className="advent-door-seal" aria-hidden="true">PASS / NO ABRIR</span>}
            </>;
            const className = `advent-door advent-door-teaser ${isActive ? 'advent-door-active' : ''} ${isOpened ? 'advent-door-double' : ''} ${isDaySeven || isDayEight || isDayNine ? 'advent-door-after-hours' : ''}`;
            return isActive ? (
              <button key={day} type="button" className={className} onClick={() => openDay(day)} disabled={isSpinning || isOpened} aria-label={isSpinning ? `Abriendo puerta ${day} de Adviento` : isOpened ? `Puerta ${day} abierta` : `Abrir puerta ${day} de Adviento`}>{face}</button>
            ) : (
              <div key={day} className={className} aria-label={`Puerta ${day}, sellada`}>{face}</div>
            );
          })}
        </div>
        <p className="advent-preview-note">{archiveToday ? featuredOpened ? adventDay === 24 ? 'Promociones hasta el 30 de diciembre. El 2x1 de poleras de 2025 se solicita al asesor por WhatsApp o en tienda.' : '15% en drops anteriores a HEAVY WEIGHT EDITION y 10% en LOVE HURTS, hasta el 22 de diciembre, hora de Bolivia.' : 'Toca la puerta de hoy para descubrir el beneficio.' : futureFinal ? 'Las sorpresas del cierre se anunciarán pronto.' : extraPointsToday ? extraPointsRevealed ? '50% de puntos extra en tus compras del 9 de diciembre vinculadas a una cuenta PASS. Sin compra mínima.' : 'Toca la puerta 09 para descubrir su sorpresa.' : afternoonToday ? afternoonRevealed ? '20% de descuento solo hoy en Afternoon 726. Las próximas puertas siguen selladas.' : 'Toca la puerta 08 para descubrir su sorpresa.' : afterHoursToday ? afterHoursRevealed ? 'Descuento automático solo hoy en prendas After Hours. Las próximas puertas siguen selladas.' : 'Toca la puerta 07 para descubrir su sorpresa. Las próximas puertas siguen selladas.' : doublePointsRevealed && doublePointsToday ? 'Puntos x2 solo en compras de hoy asociadas a una cuenta PASS. Las otras puertas no revelan sus beneficios todavía.' : 'Las promociones de las próximas puertas aún no están anunciadas.'}</p>
      </section>
    </div>
  );
}
