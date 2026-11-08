"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-[70vh] flex-col items-start justify-center bg-ink px-6 py-16 text-bone md:px-16">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">A loose thread</h1>
      <p className="mt-4 max-w-md text-bone/70">Something went wrong on our side. Your cart is safe. Please try again.</p>
      <button onClick={reset} className="btn btn-signal mt-6">Try again</button>
    </main>
  );
}
