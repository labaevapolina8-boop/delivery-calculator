import DeliveryCalculator from "@/components/DeliveryCalculator";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-blue-50/80 to-transparent" />
      <main className="relative mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <DeliveryCalculator />
      </main>
    </div>
  );
}
