"use client";

import { useEffect, useRef, useState } from "react";
import {
  findDeliveryOptions,
  type CityId,
  type DeliveryQuote,
  type PackageSize,
} from "@/lib/calculateDelivery";

const CITIES = [
  { id: "moscow" as const, label: "Москва" },
  { id: "spb" as const, label: "Санкт-Петербург" },
];

const PACKAGE_SIZES = [
  {
    id: "S" as const,
    label: "S",
    limits: ["Вес ≤ 2 кг", "Сумма ≤ 50 см", "Макс. сторона ≤ 25 см"],
  },
  {
    id: "M" as const,
    label: "M",
    limits: ["Вес ≤ 5 кг", "Сумма ≤ 75 см", "Макс. сторона ≤ 35 см"],
  },
  {
    id: "L" as const,
    label: "L",
    limits: ["Вес ≤ 12 кг", "Сумма ≤ 95 см", "Макс. сторона ≤ 45 см"],
  },
  {
    id: "XL" as const,
    label: "XL",
    limits: ["Вес ≤ 15 кг", "Сумма ≤ 145 см", "Макс. сторона ≤ 60 см"],
  },
  {
    id: "XXL" as const,
    label: "XXL",
    limits: ["Вес ≤ 20 кг", "Сумма ≤ 200 см", "Макс. сторона ≤ 150 см"],
  },
  {
    id: "XXL+" as const,
    label: "XXL+",
    limits: ["Вес ≤ 30 кг", "Сумма ≤ 300 см", "Макс. сторона ≤ 110 см"],
  },
  {
    id: "КГТ" as const,
    label: "КГТ",
    limits: ["Вес ≤ 200 кг", "Сумма ≤ 500 см", "Макс. сторона ≤ 300 см"],
  },
];

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function CitySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: CityId;
  onChange: (id: CityId) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = CITIES.find((c) => c.id === value)!;

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <div ref={rootRef} className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`flex w-full items-center rounded-xl border border-slate-200 bg-slate-50 py-3 pr-11 pl-4 text-left text-slate-900 transition-colors outline-none ${
            open
              ? "border-blue-500 bg-white ring-2 ring-blue-500/20"
              : "hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
          }`}
        >
          <span className="truncate">{selected.label}</span>
        </button>
        <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-slate-400">
          <ChevronDown
            className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
        {open && (
          <ul
            role="listbox"
            aria-label={label}
            className="absolute z-10 mt-1.5 w-full overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg shadow-slate-200/60"
          >
            {CITIES.map((city) => {
              const isSelected = city.id === value;
              return (
                <li key={city.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(city.id);
                      setOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-slate-900 transition-colors ${
                      isSelected
                        ? "bg-blue-50 font-medium text-blue-700"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    {city.label}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </label>
  );
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(price);
}

function DeliveryResultCard({ quote }: { quote: DeliveryQuote }) {
  return (
    <article className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-slate-900">
          {quote.providerName}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4 shrink-0 text-blue-500"
            aria-hidden
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
              clipRule="evenodd"
            />
          </svg>
          {quote.deliveryTime}
        </p>
      </div>
      <p className="shrink-0 text-xl font-bold text-blue-600">
        {formatPrice(quote.price)}
      </p>
    </article>
  );
}

export default function DeliveryCalculator() {
  const [from, setFrom] = useState<CityId>("moscow");
  const [to, setTo] = useState<CityId>("spb");
  const [packageSize, setPackageSize] = useState<PackageSize>("M");
  const [results, setResults] = useState<DeliveryQuote[] | null>(null);
  const [calculated, setCalculated] = useState(false);

  function handleCalculate() {
    setResults(findDeliveryOptions(from, to, packageSize));
    setCalculated(true);
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Калькулятор доставки
        </h1>
      </header>

      <div className="space-y-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <CitySelect label="Откуда" value={from} onChange={setFrom} />
          <CitySelect label="Куда" value={to} onChange={setTo} />
        </div>

        <fieldset>
          <legend className="mb-3 text-sm font-medium text-slate-700">
            Размер посылки
          </legend>
          <div className="grid grid-cols-3 justify-items-start gap-1 sm:grid-cols-4 lg:grid-cols-5">
            {PACKAGE_SIZES.map((pkg) => {
              const selected = packageSize === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setPackageSize(pkg.id)}
                  aria-pressed={selected}
                  className={`group relative h-20 w-full max-w-[108px] rounded-xl border-2 text-left [perspective:1000px] transition-all ${
                    selected
                      ? "border-blue-600 bg-blue-50 shadow-sm"
                      : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="relative h-full w-full [transform-style:preserve-3d] transition-transform duration-500 ease-out group-hover:[transform:rotateY(180deg)]">
                    <div className="absolute inset-0 flex items-center justify-center rounded-[10px] px-1.5 py-1.5 [backface-visibility:hidden]">
                      <span
                        className={`text-base font-bold ${
                          selected ? "text-blue-600" : "text-slate-800"
                        }`}
                      >
                        {pkg.label}
                      </span>
                    </div>
                    <div className="absolute inset-0 rounded-[10px] px-1.5 py-1 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      <div className="flex h-full flex-col items-center justify-center gap-0 text-center">
                        {pkg.limits.map((limit) => (
                          <p
                            key={limit}
                            className={`text-[9px] leading-3 ${
                              selected ? "text-blue-700/80" : "text-slate-500"
                            }`}
                          >
                            {limit}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={handleCalculate}
          className="w-full rounded-xl bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:bg-blue-800"
        >
          Рассчитать
        </button>
      </div>

      <section aria-label="Результаты расчёта" className="mt-8">
        <p className="mb-3 text-xs leading-5 text-slate-400">
          *Указаны средние сроки доставки с учетом ежедневной отгрузки заказов
          продавцом
        </p>
        {!calculated ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-6 w-6"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <p className="mt-4 text-sm font-medium text-slate-600">
              Результаты появятся здесь
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Выберите параметры и нажмите «Рассчитать»
            </p>
          </div>
        ) : results && results.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Варианты доставки
              </h2>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                {results.length}{" "}
                {results.length === 1
                  ? "предложение"
                  : results.length < 5
                    ? "предложения"
                    : "предложений"}
              </span>
            </div>
            <ul className="space-y-3">
              {results.map((quote) => (
                <li key={quote.providerName}>
                  <DeliveryResultCard quote={quote} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-600">
              Нет вариантов для выбранных параметров
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
