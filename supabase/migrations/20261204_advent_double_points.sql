-- Adviento PASS: compras del 4 de diciembre de 2026 suman puntos x2.
-- La ventana se expresa con offset Bolivia (UTC-04) y no afecta el bono de bienvenida.
-- El motor de lealtad existente elige el multiplicador mayor; no se acumula con Crew.
INSERT INTO public.loyalty_point_campaigns (
  name, description, multiplier, audience, starts_at, ends_at, is_active, priority
)
SELECT
  'Adviento PASS — 04/12/2026',
  'Puntos x2 en compras vinculadas a una cuenta PASS el 4 de diciembre, hora de Bolivia.',
  2,
  'all_customers',
  TIMESTAMPTZ '2026-12-04 00:00:00-04',
  TIMESTAMPTZ '2026-12-05 00:00:00-04' - INTERVAL '1 microsecond',
  true,
  100
WHERE NOT EXISTS (
  SELECT 1 FROM public.loyalty_point_campaigns
  WHERE name = 'Adviento PASS — 04/12/2026'
);
