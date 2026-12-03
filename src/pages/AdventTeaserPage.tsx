import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';
import './AdventCalendarPage.css';

const DAYS = Array.from({ length: 24 }, (_, index) => index + 1);

export default function AdventTeaserPage() {
  return (
    <div className="advent-page advent-page-teaser">
      <section className="advent-hero">
        <div className="advent-hero-inner pass-container">
          <div className="advent-hero-copy">
            <Link to="/" className="advent-back"><ArrowLeft size={16} /> Volver a PASS</Link>
            <div className="advent-hero-main">
              <p className="advent-meta">PASS presenta / Diciembre 2026</p>
              <h1>NO ABRAS<br /><span>ANTES</span><br />DE TIEMPO.</h1>
              <p className="advent-lead">Hay algo detrás de cada puerta. Por ahora, todas permanecen selladas. Pronto te contaremos cuándo se abren.</p>
              <div className="advent-count"><strong>24</strong><span>puertas selladas<br />sin adelantos, sin spoilers</span></div>
            </div>
          </div>
          <div className="advent-feature advent-feature-teaser" aria-hidden="true">
            <span className="advent-feature-face">
              <span className="advent-feature-top">PASS / DICIEMBRE <span>2026</span></span>
              <span className="advent-feature-number">?</span>
              <span className="advent-feature-bottom"><span>NO ABRIR TODAVÍA</span><LockKeyhole size={22} /></span>
            </span>
            <span className="advent-feature-behind">PASS<br />DICIEMBRE</span>
          </div>
        </div>
        <div className="advent-tape" aria-hidden="true">PASS DICIEMBRE &nbsp;—&nbsp; 24 PUERTAS &nbsp;—&nbsp; SIN SPOILERS &nbsp;—&nbsp; PASS DICIEMBRE &nbsp;—&nbsp; 24 PUERTAS &nbsp;—&nbsp; SIN SPOILERS</div>
      </section>

      <section className="advent-calendar pass-container" aria-labelledby="advent-calendar-title">
        <div className="advent-calendar-heading">
          <div><p>El calendario de PASS</p><h2 id="advent-calendar-title">Todavía bajo llave.</h2></div>
          <p>Las 24 puertas ya están aquí. Lo que guardan se revelará cuando anunciemos el inicio.</p>
        </div>
        <div className="advent-grid">
          {DAYS.map((day) => (
            <div key={day} className="advent-door advent-door-teaser" aria-label={`Puerta ${day}, sellada`}>
              <span className="advent-door-face">
                <span className="advent-door-top">Dic {String(day).padStart(2, '0')}<LockKeyhole size={15} /></span>
                <span className="advent-door-number">{String(day).padStart(2, '0')}</span>
                <span className="advent-door-bottom">Sellada</span>
              </span>
              <span className="advent-door-seal" aria-hidden="true">PASS / NO ABRIR</span>
            </div>
          ))}
        </div>
        <p className="advent-preview-note">Aún no hay sorpresas ni descuentos activos en este calendario.</p>
      </section>
    </div>
  );
}
