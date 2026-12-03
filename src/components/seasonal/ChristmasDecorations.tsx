import type { CSSProperties } from 'react';
import { Snowflake, Star, TreePine } from 'lucide-react';
import { Link } from 'react-router-dom';
import './ChristmasDecorations.css';

const FLAKES = Array.from({ length: 28 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  size: 2 + ((index * 7) % 5),
  duration: 13 + ((index * 11) % 16),
  delay: -((index * 17) % 29),
  drift: -45 + ((index * 23) % 90),
  opacity: 0.22 + ((index * 3) % 5) * 0.1,
}));

const LIGHTS = Array.from({ length: 17 }, (_, index) => ({
  left: `${(index / 16) * 100}%`,
  top: `${6 + 6 * Math.abs(Math.sin((index / 16) * Math.PI * 4))}px`,
  delay: `${(index % 5) * -.6}s`,
}));

export function ChristmasAtmosphere() {
  return (
    <div className="christmas-atmosphere" aria-hidden="true">
      <div className="christmas-snowfall">
        {FLAKES.map((flake, index) => (
          <span
            key={index}
            className="christmas-flake"
            style={{
              '--flake-left': `${flake.left}%`,
              '--flake-size': `${flake.size}px`,
              '--flake-duration': `${flake.duration}s`,
              '--flake-delay': `${flake.delay}s`,
              '--flake-drift': `${flake.drift}px`,
              '--flake-opacity': flake.opacity,
            } as CSSProperties}
          />
        ))}
      </div>
      <Star className="christmas-side-star christmas-side-star-one" strokeWidth={1.1} />
      <Snowflake className="christmas-side-star christmas-side-star-two" strokeWidth={1.1} />
    </div>
  );
}

export function ChristmasLights() {
  return (
    <div className="christmas-light-strand" aria-hidden="true">
      <svg className="christmas-light-cable" viewBox="0 0 1000 30" preserveAspectRatio="none" focusable="false">
        <path d="M0 4 Q62.5 16 125 4 T250 4 T375 4 T500 4 T625 4 T750 4 T875 4 T1000 4" />
      </svg>
      {LIGHTS.map((light, index) => (
        <span
          key={index}
          className={`christmas-bulb christmas-bulb-${index % 3}`}
          style={{ left: light.left, top: light.top, animationDelay: light.delay }}
        />
      ))}
      <span className="christmas-end-star christmas-end-star-left">✶</span>
      <span className="christmas-end-star christmas-end-star-right">✶</span>
    </div>
  );
}

export function ChristmasEditionMark({ light = false }: { light?: boolean }) {
  return <span className={`christmas-edition-mark ${light ? 'christmas-edition-mark-light' : ''}`}><Star size={15} fill="currentColor" strokeWidth={1.2} /> Diciembre en PASS</span>;
}

export function ChristmasLogoHat() {
  return (
    <svg className="christmas-logo-hat" viewBox="0 0 42 37" fill="none" aria-hidden="true" focusable="false">
      <path d="M6 28C8 16 16 6 30 3c-2 8 1 14 7 20-9-2-18-1-31 5Z" fill="#982637" />
      <path d="M30 3c-2 8 1 14 7 20-4-.9-8-1.2-12-.8 2-5 3-11 5-19.2Z" fill="#6F1B2C" />
      <path d="M5 26c10-4 21-5 32-2 1.6.4 2.5 1.9 2.1 3.3-.4 1.5-1.9 2.3-3.4 1.9-10-2.5-18.7-1.6-28.9 2.5-1.6.7-3.4-.1-4-1.7-.6-1.7.2-3.5 1.7-4.1Z" fill="#F2E9DE" />
      <circle cx="31" cy="5" r="5" fill="#F2E9DE" />
    </svg>
  );
}

export function ChristmasSectionStar() {
  return <Star className="christmas-section-star" size={25} fill="currentColor" strokeWidth={1} aria-hidden="true" />;
}

export function ChristmasFooterDetail() {
  return (
    <div className="christmas-footer-detail">
      <div className="pass-container christmas-footer-inner">
        <span className="christmas-footer-trees" aria-hidden="true"><TreePine /><TreePine /><TreePine /></span>
        <div><span>PASS / Diciembre 2026</span><strong>La calle también celebra.</strong></div>
        <Link to="/adviento">Abrir calendario <Star size={16} fill="currentColor" /></Link>
        <span className="christmas-footer-snowflake" aria-hidden="true"><Snowflake size={34} strokeWidth={1} /></span>
      </div>
    </div>
  );
}
