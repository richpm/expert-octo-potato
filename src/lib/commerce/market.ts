/**
 * Markets — prototype demonstrates one: United States · USD · English
 * (Technical Brief §17). Add markets here; nothing else assumes US/USD.
 * The live commerce platform is not confirmed: no platform is assumed.
 */
export type Market = {
  id: string;
  country: string;
  countryCode: string;
  currency: "USD";
  locale: string;
  language: string;
};

export const MARKETS = {
  us: { id: "us", country: "United States", countryCode: "US", currency: "USD", locale: "en-US", language: "English" },
} satisfies Record<string, Market>;

export const defaultMarket: Market = MARKETS.us;

export function formatMoney(amount: number, market: Market = defaultMarket): string {
  return new Intl.NumberFormat(market.locale, { style: "currency", currency: market.currency }).format(amount);
}

/**
 * Commerce adapter seam. A future integration (platform TBC) implements this.
 * The prototype adapter never transmits anything and never places an order.
 */
export type OrderDraft = { lines: { slug: string; size: string; quantity: number }[]; market: Market };
export type OrderResult = { placed: false; reference: string; message: string };

export interface CommerceAdapter {
  submit(order: OrderDraft): Promise<OrderResult>;
}

export const prototypeAdapter: CommerceAdapter = {
  async submit() {
    return {
      placed: false,
      reference: "PROTOTYPE",
      message: "No order was placed. Nothing was charged, sent or stored.",
    };
  },
};
