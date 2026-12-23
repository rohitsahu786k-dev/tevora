export type ProductPrice = {
  amount: number;
  currency: string;
  estimate?: boolean;
};

export function formatPrice(price?: ProductPrice | null) {
  if (!price) return "Price on request";
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: price.currency,
    currencyDisplay: price.currency === "INR" ? "symbol" : "code",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price.amount);
  return price.estimate ? "Estimated " + amount : amount;
}

export function linePrice(price: ProductPrice | null, quantity: number) {
  return price && { ...price, amount: price.amount * quantity };
}

export function basketSubtotal(
  items: { unitPrice: ProductPrice | null; quantity: number }[],
): ProductPrice | null {
  const currency = items[0]?.unitPrice?.currency;
  if (!currency) return null;
  let amount = 0;
  for (const item of items) {
    if (item.unitPrice?.currency !== currency) return null;
    amount += item.unitPrice.amount * item.quantity;
  }
  return items.some((item) => item.unitPrice?.estimate)
    ? { amount, currency, estimate: true }
    : { amount, currency };
}
