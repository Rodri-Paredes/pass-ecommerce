-- Adviento PASS: 50% de puntos extra según la compra, sin compra mínima.
-- Aplicar en producción antes de activar DAY_NINE_CAMPAIGN_READY.
-- El multiplicador 1.5 se aplica únicamente el 9 de diciembre en Bolivia.
-- No modifica el bono de bienvenida; el motor usa el mayor multiplicador,
-- sin acumularlo con otras campañas o Crew.
INSERT INTO public.loyalty_point_campaigns (
  name, description, multiplier, audience, starts_at, ends_at, is_active, priority
)
SELECT
  'Adviento PASS — 09/12/2026',
  'Gana 50% de puntos extra según tu compra, sin compra mínima, el 9 de diciembre de 2026.',
  1.5,
  'all_customers',
  TIMESTAMPTZ '2026-12-09 00:00:00-04',
  TIMESTAMPTZ '2026-12-10 00:00:00-04' - INTERVAL '1 microsecond',
  true,
  100
WHERE NOT EXISTS (
  SELECT 1 FROM public.loyalty_point_campaigns
  WHERE name = 'Adviento PASS — 09/12/2026'
);
