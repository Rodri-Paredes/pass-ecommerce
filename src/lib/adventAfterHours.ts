import { useSyncExternalStore } from 'react';
import type { Product } from '../types';

export const AFTER_HOURS_DROP_ID = 'bd69b93a-f721-4102-8952-6a791c3bdcc1';
export const AFTER_HOURS_CODE = 'AFTER07';
export const ADVENT_DAY_SEVEN_KEY = 'pass-advent-2026-day-07-opened';
export const AFTERNOON_DROP_ID = '6c9510ea-d1a0-4a2b-883d-9ff6a174584e';
export const ADVENT_DAY_EIGHT_KEY = 'pass-advent-2026-day-08-opened';
export const ADVENT_PROMO_EVENT = 'pass-advent-promo-change';

export function getAdventPromo(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/La_Paz', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const date = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  if (date.year !== '2026' || date.month !== '12') return null;
  if (date.day === '07') return { day: 7, key: ADVENT_DAY_SEVEN_KEY, dropId: AFTER_HOURS_DROP_ID, name: 'After Hours', percent: 10 };
  if (date.day === '08') return { day: 8, key: ADVENT_DAY_EIGHT_KEY, dropId: AFTERNOON_DROP_ID, name: 'Afternoon 726', percent: 20 };
  return null;
}

export function isAfterHoursPromoUnlocked() {
  const promo = getAdventPromo();
  if (!promo) return false;
  try {
    return window.localStorage.getItem(promo.key) === 'true';
  } catch {
    return false;
  }
}

const listeners = new Set<() => void>();
let currentValue = false;
let timer: number | null = null;

function updatePromo() {
  const next = isAfterHoursPromoUnlocked();
  if (next === currentValue) return;
  currentValue = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    currentValue = isAfterHoursPromoUnlocked();
    window.addEventListener(ADVENT_PROMO_EVENT, updatePromo);
    window.addEventListener('storage', updatePromo);
    window.addEventListener('focus', updatePromo);
    timer = window.setInterval(updatePromo, 15_000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener(ADVENT_PROMO_EVENT, updatePromo);
      window.removeEventListener('storage', updatePromo);
      window.removeEventListener('focus', updatePromo);
      if (timer !== null) window.clearInterval(timer);
      timer = null;
    }
  };
}

export function useAfterHoursPromo() {
  return useSyncExternalStore(subscribe, isAfterHoursPromoUnlocked, () => false);
}

/** La promo de Adviento no se acumula con otros descuentos del catálogo. */
export function effectiveDiscountPercent(product: Pick<Product, 'drop_id'>, catalogPercent: number | undefined, afterHoursUnlocked: boolean) {
  const base = catalogPercent ?? 0;
  const promo = getAdventPromo();
  return afterHoursUnlocked && promo && product.drop_id === promo.dropId ? Math.max(base, promo.percent) : base;
}
