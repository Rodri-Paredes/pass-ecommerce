import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';
import './AdventCalendarPage.css';

const DAYS = Array.from({ length: 24 }, (_, index) => index + 1);
const OPENED_DAY_FOUR_KEY = 'pass-advent-2026-day-04-opened';

function wasDayFourOpened() {
  try {
    return window.localStorage.getItem(OPENED_DAY_FOUR_KEY) === 'true';
  } catch {
    return false;
  }
}

function getAdventDay() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/La_Paz', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const day = Number(parts.find((part) => part.type === 'day')?.value);
  if (year !== 2026 || month !== 12) return year > 2026 ? 25 : 0;
  return day;
}

export default function AdventTeaserPage() {
  const [adventDay, setAdventDay] = useState(getAdventDay);
  const [dayFourOpened, setDayFourOpened] = useState(wasDayFourOpened);
  const [dayFourSpinning, setDayFourSpinning] = useState(false);
  const revealTimer = useRef<number | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setAdventDay(getAdventDay()), 30_000);
    return () => {
      window.clearInterval(timer);
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    };
  }, []);
  const doublePointsToday = adventDay === 4;
  const dayFourAvailable = adventDay >= 4;
  const doublePointsRevealed = dayFourAvailable && dayFourOpened;

  function revealDayFour() {
    setDayFourOpened(true);
    setDayFourSpinning(false);
    revealTimer.current = null;
    try {
      window.localStorage.setItem(OPENED_DAY_FOUR_KEY, 'true');
    } catch {
      // La puerta sigue funcionando aunque el navegador no permita guardar el estado.
    }
  }

  function openDayFour() {
    if (!dayFourAvailable || dayFourOpened || dayFourSpinning) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealDayFour();
      return;
    }
    setDayFourSpinning(true);
    revealTimer.current = window.setTimeout(revealDayFour, 1050);
  }

  return (
    <div className="advent-page advent-page-teaser">
      <section className="advent-hero">
        <div className="advent-hero-inner pass-container">
          <div className="advent-hero-copy">
            <Link to="/" className="advent-back"><ArrowLeft size={16} /> Volver a PASS</Link>
            <div className="advent-hero-main" aria-live="polite">
              <p className="advent-meta">PASS presenta / Diciembre 2026</p>
              {doublePointsToday && !doublePointsRevealed ? (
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
                  <p className="advent-lead">{doublePointsRevealed ? 'La puerta 04 ya se abrió. Las próximas sorpresas siguen bajo llave.' : dayFourAvailable ? 'La puerta 04 ya puede abrirse. Las próximas sorpresas siguen bajo llave.' : 'Hay algo detrás de cada puerta. Por ahora, todas permanecen selladas. Pronto te contaremos cuándo se abren.'}</p>
                  <div className="advent-count"><strong>24</strong><span>puertas en el calendario<br />sin adelantos de lo que viene</span></div>
                </>
              )}
            </div>
          </div>
          <button type="button" className={`advent-feature advent-feature-teaser ${dayFourAvailable ? 'advent-feature-available' : ''} ${dayFourSpinning ? 'is-spinning' : ''} ${doublePointsRevealed ? 'advent-feature-double is-opening' : ''}`} onClick={openDayFour} disabled={!dayFourAvailable || dayFourSpinning || doublePointsRevealed} aria-label={dayFourSpinning ? 'Abriendo puerta 04 de Adviento' : doublePointsRevealed ? 'Puerta 04 abierta: puntos x2' : dayFourAvailable ? 'Abrir puerta 04 de Adviento' : 'Puerta 04 todavía cerrada'}>
            <span className="advent-feature-face">
              <span className="advent-feature-top">PASS / DICIEMBRE <span>2026</span></span>
              <span className="advent-feature-number">{dayFourAvailable ? '04' : '?'}</span>
              <span className="advent-feature-bottom"><span>{dayFourAvailable ? doublePointsRevealed ? 'PUERTA ABIERTA' : dayFourSpinning ? 'ABRIENDO...' : 'TOCA PARA ABRIR' : 'NO ABRIR TODAVÍA'}</span>{dayFourAvailable ? <ArrowUpRight size={22} /> : <LockKeyhole size={22} />}</span>
            </span>
            <span className="advent-feature-behind">{doublePointsRevealed ? <><strong>x2</strong><small>{doublePointsToday ? 'PUNTOS HOY' : '04 DIC / FINALIZÓ'}</small></> : <>PASS<br />DICIEMBRE</>}</span>
          </button>
        </div>
        <div className="advent-tape" aria-hidden="true">{doublePointsToday ? doublePointsRevealed ? '04 DICIEMBRE  —  PUNTOS X2  —  SOLO HOY  —  04 DICIEMBRE  —  PUNTOS X2  —  SOLO HOY' : '04 DICIEMBRE  —  UNA PUERTA POR ABRIR  —  04 DICIEMBRE  —  UNA PUERTA POR ABRIR' : 'PASS DICIEMBRE  —  24 PUERTAS  —  SIN SPOILERS  —  PASS DICIEMBRE  —  24 PUERTAS  —  SIN SPOILERS'}</div>
      </section>

      <section className="advent-calendar pass-container" aria-labelledby="advent-calendar-title">
        <div className="advent-calendar-heading">
          <div><p>El calendario de PASS</p><h2 id="advent-calendar-title">{doublePointsRevealed ? 'La 04 está abierta.' : dayFourAvailable ? 'La 04 te espera.' : 'Todavía bajo llave.'}</h2></div>
          <p>{doublePointsRevealed && doublePointsToday ? 'Hoy tus compras vinculadas a PASS suman puntos x2. El regalo de bienvenida no se duplica.' : 'Las próximas puertas siguen cerradas. Cada beneficio se anuncia cuando llega su día.'}</p>
        </div>
        <div className="advent-grid">
          {DAYS.map((day) => {
            const isDayFour = day === 4 && dayFourAvailable;
            const face = <>
              <span className="advent-door-face">
                <span className="advent-door-top">Dic {String(day).padStart(2, '0')}{isDayFour ? <ArrowUpRight size={15} /> : <LockKeyhole size={15} />}</span>
                <span className="advent-door-number">{isDayFour && doublePointsRevealed ? 'x2' : String(day).padStart(2, '0')}</span>
                <span className="advent-door-bottom">{isDayFour ? doublePointsRevealed ? doublePointsToday ? 'Puntos dobles hoy' : 'Finalizó' : dayFourSpinning ? 'Abriendo...' : 'Toca para abrir' : 'Sellada'}</span>
              </span>
              {!isDayFour && <span className="advent-door-seal" aria-hidden="true">PASS / NO ABRIR</span>}
            </>;
            const className = `advent-door advent-door-teaser ${isDayFour ? 'advent-door-active' : ''} ${isDayFour && dayFourSpinning ? 'is-spinning' : ''} ${isDayFour && doublePointsRevealed ? 'advent-door-double' : ''}`;
            return isDayFour ? (
              <button key={day} type="button" className={className} onClick={openDayFour} disabled={dayFourSpinning || doublePointsRevealed} aria-label={dayFourSpinning ? 'Abriendo puerta 4 de Adviento' : doublePointsRevealed ? `Puerta 4, puntos x2 ${doublePointsToday ? 'hoy' : 'finalizados'}` : 'Abrir puerta 4 de Adviento'}>{face}</button>
            ) : (
              <div key={day} className={className} aria-label={`Puerta ${day}, sellada`}>{face}</div>
            );
          })}
        </div>
        <p className="advent-preview-note">{doublePointsRevealed && doublePointsToday ? 'Puntos x2 solo en compras de hoy asociadas a una cuenta PASS. Las otras puertas no revelan sus beneficios todavía.' : 'Toca la puerta 04 para descubrirla. Las promociones de las próximas puertas aún no están anunciadas.'}</p>
      </section>
    </div>
  );
}
