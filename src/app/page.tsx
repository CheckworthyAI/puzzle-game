import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-stone-100 via-amber-50 to-stone-200 px-4 py-16">
      <main className="w-full max-w-3xl rounded-3xl border border-amber-200 bg-white/70 p-10 text-center shadow-2xl shadow-stone-600/20 backdrop-blur">
        <p className="text-sm uppercase tracking-[0.4em] text-amber-500">
          Plex Puzzle
        </p>
        <h1 className="mt-4 text-4xl font-semibold text-stone-900 md:text-5xl">
          Turn any photo into a jigsaw puzzle.
        </h1>
        <Link
          href="/play"
          className="mt-10 inline-flex items-center justify-center rounded-full bg-amber-500 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-amber-300/60 transition hover:-translate-y-0.5 hover:bg-amber-400"
        >
          Start a Puzzle
        </Link>
      </main>
    </div>
  );
}
