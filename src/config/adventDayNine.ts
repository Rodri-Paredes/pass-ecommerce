// Activar después de aplicar 20261209_advent_extra_points.sql en producción.
export const DAY_NINE_CAMPAIGN_READY = false;
export const DAY_NINE_KEY = 'pass-advent-2026-day-09-opened';
export const DAY_NINE_PREVIEW_UNTIL = '2026-12-08T23:30:00Z';

export function isDayNinePreview(search: string, now = new Date()) {
  return new URLSearchParams(search).get('preview') === '09'
    && now >= new Date('2026-12-08T04:00:00Z')
    && now < new Date(DAY_NINE_PREVIEW_UNTIL);
}
