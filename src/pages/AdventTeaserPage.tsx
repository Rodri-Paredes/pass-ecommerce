import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';
import './AdventCalendarPage.css';

const DAYS = Array.from({ length: 24 }, (_, index) => index + 1);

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
  useEffect(() => {
    const timer = window.setInterval(() => setAdventDay(getAdventDay()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const doublePointsToday = adventDay === 4;
  const doublePointsRevealed = adventDay >= 4;

  return (
    <div className="advent-page advent-page-teaser">
      <section className="advent-hero">
        <div className="advent-hero-inner pass-container">
          <div className="advent-hero-copy">
            <Link to="/" className="advent-back"><ArrowLeft size={16} /> Volver a PASS</Link>
            <div className="advent-hero-main">
              <p className="advent-meta">PASS presenta / Diciembre 2026</p>
              {doublePointsToday ? (
                <>
                  <h1>HOY SUMAS<br /><span>EL DOBLE.</span></h1>
                  <p className="advent-lead">La puerta 04 está abierta: tus compras de hoy vinculadas a tu cuenta PASS suman puntos x2. Solo hasta medianoche, hora de Bolivia.</p>
                  <div className="advent-count"><strong>x2</strong><span>puntos en compras de hoy<br />4 de diciembre · hora de Bolivia</span></div>
                  <Link className="advent-points-link" to="/account">Ver mis puntos <ArrowUpRight size={17} /></Link>
                </>
              ) : (
                <>
                  <h1>NO ABRAS<br /><span>ANTES</span><br />DE TIEMPO.</h1>
                  <p className="advent-lead">{doublePointsRevealed ? 'La puerta 04 ya se abrió. Las próximas sorpresas siguen bajo llave.' : 'Hay algo detrás de cada puerta. Por ahora, todas permanecen selladas. Pronto te contaremos cuándo se abren.'}</p>
                  <div className="advent-count"><strong>24</strong><span>puertas en el calendario<br />sin adelantos de lo que viene</span></div>
                </>
              )}
            </div>
          </div>
          <div className={`advent-feature advent-feature-teaser ${doublePointsRevealed ? 'advent-feature-double' : ''}`} aria-hidden="true">
            <span className="advent-feature-face">
              <span className="advent-feature-top">PASS / DICIEMBRE <span>2026</span></span>
              <span className="advent-feature-number">{doublePointsRevealed ? 'x2' : '?'}</span>
              <span className="advent-feature-bottom"><span>{doublePointsToday ? '04 DIC / PUNTOS DOBLES' : doublePointsRevealed ? '04 DIC / YA TERMINÓ' : 'NO ABRIR TODAVÍA'}</span>{doublePointsRevealed ? <ArrowUpRight size={22} /> : <LockKeyhole size={22} />}</span>
            </span>
            <span className="advent-feature-behind">PASS<br />DICIEMBRE</span>
          </div>
        </div>
        <div className="advent-tape" aria-hidden="true">{doublePointsToday ? '04 DICIEMBRE  —  PUNTOS X2  —  SOLO HOY  —  04 DICIEMBRE  —  PUNTOS X2  —  SOLO HOY' : 'PASS DICIEMBRE  —  24 PUERTAS  —  SIN SPOILERS  —  PASS DICIEMBRE  —  24 PUERTAS  —  SIN SPOILERS'}</div>
      </section>

      <section className="advent-calendar pass-container" aria-labelledby="advent-calendar-title">
        <div className="advent-calendar-heading">
          <div><p>El calendario de PASS</p><h2 id="advent-calendar-title">{doublePointsToday ? 'La 04 está abierta.' : 'Todavía bajo llave.'}</h2></div>
          <p>{doublePointsToday ? 'Hoy tus compras vinculadas a PASS suman puntos x2. El regalo de bienvenida no se duplica.' : 'Las próximas puertas siguen cerradas. Cada beneficio se anuncia cuando llega su día.'}</p>
        </div>
        <div className="advent-grid">
          {DAYS.map((day) => (
            <div key={day} className={`advent-door advent-door-teaser ${day === 4 && doublePointsRevealed ? 'advent-door-double' : ''}`} aria-label={day === 4 && doublePointsRevealed ? `Puerta 4, puntos x2 ${doublePointsToday ? 'hoy' : 'finalizados'}` : `Puerta ${day}, sellada`}>
              <span className="advent-door-face">
                <span className="advent-door-top">Dic {String(day).padStart(2, '0')}{day === 4 && doublePointsRevealed ? <ArrowUpRight size={15} /> : <LockKeyhole size={15} />}</span>
                <span className="advent-door-number">{day === 4 && doublePointsRevealed ? 'x2' : String(day).padStart(2, '0')}</span>
                <span className="advent-door-bottom">{day === 4 && doublePointsRevealed ? doublePointsToday ? 'Puntos dobles hoy' : 'Finalizó' : 'Sellada'}</span>
              </span>
              {!(day === 4 && doublePointsRevealed) && <span className="advent-door-seal" aria-hidden="true">PASS / NO ABRIR</span>}
            </div>
          ))}
        </div>
        <p className="advent-preview-note">{doublePointsToday ? 'Puntos x2 solo en compras de hoy asociadas a una cuenta PASS. Las otras puertas no revelan sus beneficios todavía.' : 'Las promociones de las próximas puertas aún no están anunciadas.'}</p>
      </section>
    </div>
  );
}
