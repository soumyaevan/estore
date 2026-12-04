const nokAmount = new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 2 });

export function formatCatalogPrice(priceMinor: number) {
  return nokAmount.format(priceMinor / 100) + " kr";
}
