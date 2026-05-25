import { tariffs, type PackageSize, type Tariff } from "@data/tariffs";

export type CityId = "moscow" | "spb";

export type { PackageSize };

export interface DeliveryQuote {
  providerName: string;
  price: number;
  deliveryTime: string;
}

const CITY_LABELS: Record<CityId, string> = {
  moscow: "Москва",
  spb: "Санкт-Петербург",
};

export function findDeliveryOptions(
  from: CityId,
  to: CityId,
  size: PackageSize,
  tariffList: Tariff[] = tariffs,
): DeliveryQuote[] {
  const fromLabel = CITY_LABELS[from];
  const toLabel = CITY_LABELS[to];

  return tariffList
    .filter(
      (t) => t.from === fromLabel && t.to === toLabel && t.size === size,
    )
    .map(({ provider, price, days }) => ({
      providerName: provider,
      price,
      deliveryTime: days,
    }))
    .sort((a, b) => a.price - b.price);
}
