export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-[#11100e] px-6 py-24 text-[#f3e7d0]">
      <div className="mx-auto max-w-xl rounded-3xl border border-[#e0b873]/30 bg-[#1b1713] p-8 text-center shadow-2xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-[#e0b873]">WasetTravel</p>
        <h1 className="mb-4 text-3xl font-bold">You are offline</h1>
        <p className="text-[#d6c8b3]">Reconnect to explore journeys, check availability, and complete bookings.</p>
        <a href="/en" className="mt-7 inline-flex rounded-full bg-[#e0b873] px-6 py-3 font-bold text-[#211a13]">
          Try again
        </a>
      </div>
    </main>
  );
}
