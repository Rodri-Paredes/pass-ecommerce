// No publicar promociones futuras en el código de la tienda antes de anunciarlas.
export interface AdventOffer {
  productId: string;
  amountOff: number;
}

export const ADVENT_OFFERS: Partial<Record<number, AdventOffer>> = {};
