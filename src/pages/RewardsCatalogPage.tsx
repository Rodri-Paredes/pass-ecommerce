import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Crown,
  Lock,
  PackageOpen,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { passCrewService } from '../services/passCrewService';
import { useCustomerAuthStore } from '../store/customerAuthStore';
import type { LoyaltyReward, LoyaltySummary } from '../types';

type CrewBenefit = {
  title: string;
  label: string;
  description: string;
  note: string;
  icon: LucideIcon;
};

const crewBenefits: CrewBenefit[] = [
  {
    title: 'Puntos x2',
    label: 'PASS CREW / PRÓXIMAMENTE',
    description:
      'Tus compras acumulan el doble de puntos mientras tu membresía esté activa.',
    note: 'Beneficio adicional',
    icon: Sparkles,
  },
  {
    title: 'Drops antes que todos',
    label: 'PASS CREW / PRÓXIMAMENTE',
    description:
      'Conoce y compra las nuevas colecciones antes de que se abran al resto.',
    note: 'Beneficio adicional',
    icon: PackageOpen,
  },
  {
    title: 'Envío gratis',
    label: 'PASS CREW / PRÓXIMAMENTE',
    description:
      'Recibe tus pedidos sin costo de envío dentro de Bolivia.',
    note: 'Beneficio adicional',
    icon: Truck,
  },
];

// Metas orientativas: no son recompensas activas ni se descuentan puntos.
const draftProductGoals = [
  { category: 'Polera seleccionada', points: 2500, number: '01' },
  { category: 'Pantalón seleccionado', points: 4500, number: '02' },
  { category: 'Hoodie seleccionado', points: 7000, number: '03' },
];

export default function RewardsCatalogPage() {
  const { customer, isAuthenticated } = useCustomerAuthStore();
  const [rewards, setRewards] = useState<LoyaltyReward[]>([]);
  const [loyalty, setLoyalty] = useState<LoyaltySummary | null>(null);

  useEffect(() => {
    passCrewService.getPublicRewards().then(setRewards).catch(() => setRewards([]));
  }, []);

  useEffect(() => {
    if (!customer) {
      setLoyalty(null);
      return;
    }

    passCrewService.getMyLoyaltySummary(customer.id).then(setLoyalty).catch(() => setLoyalty(null));
  }, [customer]);

  return (
    <main className="min-h-[75vh] bg-[#0d0d0c] px-5 py-20 text-white sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-10 border-b border-white/10 pb-12 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.3em] text-[#f34a36]">
              <Sparkles className="h-4 w-4" /> PASS / Puntos y beneficios
            </p>
            <h1 className="mt-6 text-[clamp(3.6rem,9vw,8rem)] font-black uppercase leading-[.8] tracking-[-.08em]">
              Tus puntos<br />
              <span className="text-white/35">abren más.</span>
            </h1>
            <p className="mt-8 max-w-xl text-sm leading-6 text-white/55 sm:text-base">
              Crea tu cuenta PASS para acumular puntos con tus compras. PASS Crew será una
              suscripción pagada con ventajas adicionales; todavía no está disponible.
            </p>
          </div>

          {loyalty?.enabled && (
            <div className="border-l border-[#f34a36] pl-5 sm:text-right">
              <p className="font-mono text-6xl font-bold tracking-[-.1em]">
                {loyalty.points_balance.toLocaleString('es-BO')}
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[.25em] text-white/35">
                Puntos disponibles
              </p>
            </div>
          )}
        </header>

        <section className="mt-16" aria-labelledby="product-goals">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.3em] text-champagne">Propuesta / Próximamente</p>
              <h2 id="product-goals" className="mt-3 text-3xl font-black uppercase tracking-[-.06em] sm:text-5xl">Prendas por puntos.</h2>
            </div>
            <p className="max-w-sm text-xs leading-5 text-white/50">Metas en preparación. No hay canjes activos: modelos, tallas, stock y reglas se anunciarán antes de abrirlos.</p>
          </div>
          <div className="grid border-y border-white/10 md:grid-cols-3">
            {draftProductGoals.map((goal) => (
              <article key={goal.number} className="relative flex min-h-56 flex-col justify-between border-b border-white/10 px-5 py-6 last:border-b-0 md:border-b-0 md:border-r md:border-white/10 md:last:border-r-0 sm:px-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[11px] text-champagne">{goal.number} / META</span>
                  <Lock className="h-4 w-4 text-white/35" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-5xl font-bold tracking-[-.08em] sm:text-6xl">{goal.points.toLocaleString('es-BO')}<span className="ml-2 text-sm tracking-normal text-white/45">PTS</span></p>
                  <h3 className="mt-3 text-base font-semibold">{goal.category}</h3>
                  <p className="mt-2 text-[11px] uppercase tracking-[.14em] text-white/35">Canje aún no disponible</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-white/40">Estas metas son orientativas y pueden cambiar. Los puntos se ganan con compras, pero no equivalen a bolivianos al canjear.</p>
        </section>

        <section className="mt-20" aria-labelledby="crew-benefits">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.3em] text-[#f34a36]">
                PASS Crew / Próximamente
              </p>
              <h2
                id="crew-benefits"
                className="mt-3 text-3xl font-black uppercase tracking-[-.06em] sm:text-5xl"
              >
                Lo que suma Crew.
              </h2>
            </div>
            <span className="hidden font-mono text-xs text-white/30 sm:block">{crewBenefits.length.toString().padStart(2, '0')} BENEFICIOS</span>
          </div>

          <div className="grid border-y border-white/10 sm:grid-cols-2">
            {crewBenefits.map((benefit, index) => {
              const BenefitIcon = benefit.icon;

              return (
                <article
                  key={benefit.title}
                  className={`group relative min-h-64 overflow-hidden px-6 py-7 sm:px-8 sm:py-9 ${
                    index % 2 === 0 ? 'sm:border-r sm:border-white/10' : ''
                  } ${index < crewBenefits.length - 1 ? 'border-b border-white/10' : ''}`}
                >
                  <div className="absolute right-5 top-4 font-mono text-7xl font-black tracking-[-.12em] text-white/[.035] transition-colors group-hover:text-[#f34a36]/10">
                    0{index + 1}
                  </div>
                  <BenefitIcon className="relative h-5 w-5 text-[#f34a36]" strokeWidth={1.5} />
                  <p className="relative mt-8 text-[10px] font-bold uppercase tracking-[.24em] text-[#f34a36]">
                    {benefit.label}
                  </p>
                  <h3 className="relative mt-3 text-2xl font-semibold tracking-[-.04em]">
                    {benefit.title}
                  </h3>
                  <p className="relative mt-4 max-w-md text-sm leading-6 text-white/50">
                    {benefit.description}
                  </p>
                  <p className="relative mt-7 font-mono text-[10px] font-bold uppercase tracking-[.16em] text-white/35">
                    {benefit.note}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {rewards.length > 0 && (
          <section className="mt-20" aria-labelledby="points-rewards">
            <div className="mb-8 flex items-end justify-between gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.3em] text-champagne">
                  Catálogo permanente
                </p>
                <h2
                  id="points-rewards"
                  className="mt-3 text-3xl font-black uppercase tracking-[-.06em] sm:text-5xl"
                >
                  Recompensas en preparación.
                </h2>
              </div>
              <span className="font-mono text-xs text-white/30">
                {rewards.length.toString().padStart(2, '0')}
              </span>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {rewards.map((reward, index) => (
                <article
                  key={reward.id}
                  className="grid gap-5 py-7 sm:grid-cols-[70px_1fr_auto] sm:items-center"
                >
                  <span className="font-mono text-xs text-champagne">0{index + 1}</span>
                  <div>
                    <h3 className="text-xl font-semibold">{reward.name}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-5 text-white/45">{reward.description}</p>
                    <p className="mt-4 font-mono text-xs tracking-[.15em] text-champagne">
                      {reward.points_cost.toLocaleString('es-BO')} PTS
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center justify-center gap-3 border border-champagne/50 px-5 py-3 text-[10px] font-bold uppercase tracking-[.16em] text-champagne opacity-90"
                  >
                    Canjear <Lock className="h-3.5 w-3.5" />
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-white/65">
              {isAuthenticated
                ? 'Tu código PASS, celular o CI permite validar tus compras en caja.'
                : 'Crea tu cuenta PASS para comenzar a acumular puntos con tus compras.'}
            </p>
            <p className="mt-2 text-xs text-white/35">
              Tus puntos acumulados se muestran en tu cuenta PASS.
            </p>
          </div>
          <Link
            to={isAuthenticated ? '/account' : '/signup?redirect=/pass-crew/recompensas'}
            className="inline-flex items-center gap-3 bg-[#f34a36] px-6 py-4 text-[10px] font-bold uppercase tracking-[.18em] text-black transition-colors hover:bg-white"
          >
            {isAuthenticated ? 'Ver mis puntos' : 'Crear mi PASS'} <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <p className="mt-5 flex items-center gap-2 text-xs text-white/30">
          <Crown className="h-3.5 w-3.5 text-champagne" /> PASS Crew aún no está disponible; sus beneficios se anunciarán aparte.
        </p>
      </div>
    </main>
  );
}
