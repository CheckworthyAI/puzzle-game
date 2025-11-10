"use client";

type Props = {
  value: number;
  onSelect: (size: number) => void;
};

const GRID_SIZE = 4;

export default function GridSelector({ value, onSelect }: Props) {
  return (
    <div className="flex flex-col gap-2 text-left">
      <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
        Grid
      </p>
      <button
        type="button"
        onClick={() => onSelect(GRID_SIZE)}
        className="flex items-center justify-between rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 shadow-inner hover:border-amber-500 hover:text-amber-600"
      >
        {GRID_SIZE} × {GRID_SIZE}
        <span className="text-xs font-normal text-stone-400">
          {value === GRID_SIZE ? "Selected" : "Tap to use"}
        </span>
      </button>
    </div>
  );
}
