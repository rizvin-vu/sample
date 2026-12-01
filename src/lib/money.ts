const whole = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const fractional = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Integer paise -> "₹1,299" / "₹1,299.50". */
export function formatPaise(paise: number): string {
  return paise % 100 === 0 ? whole.format(paise / 100) : fractional.format(paise / 100);
}

export function discountPercent(pricePaise: number, compareAtPricePaise?: number): number | null {
  if (!compareAtPricePaise || compareAtPricePaise <= pricePaise) return null;
  return Math.round(((compareAtPricePaise - pricePaise) / compareAtPricePaise) * 100);
}
