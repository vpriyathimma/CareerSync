export default function Home() {
  return (
    <main className="flex min-h-[calc(100vh-5.5rem)] items-center justify-center">
      <section className="w-full max-w-3xl px-6 text-center sm:px-8">
        <p className="editorial-label text-[0.75rem] tracking-[0.34em] text-[var(--muted)]">CareerSync</p>
        <h1 className="mt-6 text-6xl font-semibold tracking-[-0.06em] text-[var(--fg)] sm:text-7xl lg:text-8xl">
          CareerSync
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-[var(--muted)] sm:text-xl">
          Your Internship Hunt, Simplified.
        </p>
      </section>
    </main>
  );
}
