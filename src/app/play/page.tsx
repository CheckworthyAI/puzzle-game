"use client";

import { useState } from "react";
import GridSelector from "@/components/GridSelector";
import ImageUploader from "@/components/ImageUploader";
import PuzzleBoard from "@/components/PuzzleBoard";

const DEFAULT_GRID = 4;

export default function PlayPage() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [gridSize, setGridSize] = useState(DEFAULT_GRID);

  function handleReset() {
    setImageSrc(null);
    setGridSize(DEFAULT_GRID);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-100 via-amber-50 to-stone-100 py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4">
        <header className="rounded-3xl border border-amber-200 bg-white/70 p-6 text-center shadow-lg shadow-stone-500/10">
          <p className="text-sm uppercase tracking-[0.4em] text-amber-500">
            Plex Puzzle
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-stone-900">
            Solve the Puzzle
          </h1>
          <p className="mt-2 text-base text-stone-600">
            Upload a image and we will slice it into a 4 × 4 puzzle directly
            inside the framed board. Drag pieces & complete the puzzle
          </p>
        </header>

        <div className="flex justify-center">
          <PuzzleBoard imageSrc={imageSrc} gridSize={gridSize} />
        </div>

        <section className="flex flex-col gap-4 rounded-3xl border border-amber-200 bg-white/90 p-6 shadow-lg shadow-stone-500/10 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-wrap items-center justify-center gap-6 md:justify-start">
            <ImageUploader onUpload={setImageSrc} />
            <span className="hidden h-12 w-px bg-stone-200 md:block" />
            <GridSelector value={gridSize} onSelect={setGridSize} />
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-stone-300 px-6 py-2 text-sm font-semibold text-stone-600 shadow-sm transition hover:border-amber-500 hover:text-amber-600"
          >
            Reset Board
          </button>
        </section>
      </div>
    </div>
  );
}
