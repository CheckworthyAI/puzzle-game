"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { loadImage } from "@/lib/puzzle/loadImage";
import type { PuzzleTile } from "@/lib/puzzle/type";

export type PuzzleBoardProps = {
  imageSrc: string | null;
  gridSize: number;
};

const BOARD_SIZE_PX = 500;
const SCATTER_MARGIN = 20;

type TileState = PuzzleTile & {
  id: string;
  dataUrl: string;
};

type BoardStatus = "idle" | "loading" | "ready";
const SNAP_DISTANCE = 14;

export default function PuzzleBoard({ imageSrc, gridSize }: PuzzleBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const [tiles, setTiles] = useState<TileState[]>([]);
  const [status, setStatus] = useState<BoardStatus>("idle");
  const [activeTileId, setActiveTileId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function preparePuzzle() {
      if (!imageSrc) {
        setTiles([]);
        setPreviewImage(null);
        setStatus("idle");
        return;
      }

      setStatus("loading");
      try {
        const { tiles: sliced, preview } = await sliceImageToTiles(
          imageSrc,
          gridSize,
        );
        if (cancelled) return;
        setTiles(sliced);
        setPreviewImage(preview);
        setStatus("ready");
      } catch (error) {
        console.error("Failed to build puzzle", error);
        if (!cancelled) {
          setTiles([]);
          setPreviewImage(null);
          setStatus("idle");
        }
      }
    }

    preparePuzzle();
    return () => {
      cancelled = true;
    };
  }, [imageSrc, gridSize]);

  const clamp = useCallback((value: number, max: number) => {
    if (value < 0) return 0;
    if (value > max) return max;
    return value;
  }, []);

  const updatePosition = useCallback(
    (tileId: string, nextX: number, nextY: number) => {
      setTiles((prev) =>
        prev.map((tile) => {
          if (tile.id !== tileId || tile.locked) return tile;
          return {
            ...tile,
            x: clamp(nextX, BOARD_SIZE_PX - tile.width),
            y: clamp(nextY, BOARD_SIZE_PX - tile.height),
          };
        }),
      );
    },
    [clamp],
  );

  const snapTile = useCallback((tileId: string) => {
    setTiles((prev) =>
      prev.map((tile) => {
        if (tile.id !== tileId || tile.locked) return tile;
        const distance = Math.hypot(
          tile.x - tile.targetX,
          tile.y - tile.targetY,
        );
        if (distance <= SNAP_DISTANCE) {
          return {
            ...tile,
            x: tile.targetX,
            y: tile.targetY,
            locked: true,
          };
        }
        return tile;
      }),
    );
  }, []);

  const handlePointerDown = useCallback(
    (tileId: string, event: React.PointerEvent<HTMLDivElement>) => {
      if (status !== "ready") return;
      const tile = tiles.find((t) => t.id === tileId);
      if (!tile || tile.locked) return;

      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return;

      dragOffsetRef.current = {
        x: event.clientX - rect.left - tile.x,
        y: event.clientY - rect.top - tile.y,
      };

      setTiles((prev) => {
        const idx = prev.findIndex((t) => t.id === tileId);
        if (idx === -1) return prev;
        const reordered = [...prev];
        const [selected] = reordered.splice(idx, 1);
        reordered.push(selected);
        return reordered;
      });

      setActiveTileId(tileId);
      event.currentTarget.setPointerCapture(event.pointerId);
      event.preventDefault();
    },
    [status, tiles],
  );

  const handlePointerMove = useCallback(
    (tileId: string, event: React.PointerEvent<HTMLDivElement>) => {
      if (activeTileId !== tileId) return;
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return;

      const pointerX = event.clientX - rect.left;
      const pointerY = event.clientY - rect.top;
      updatePosition(tileId, pointerX - dragOffsetRef.current.x, pointerY - dragOffsetRef.current.y);
    },
    [activeTileId, updatePosition],
  );

  const handlePointerUp = useCallback(
    (tileId: string, event: React.PointerEvent<HTMLDivElement>) => {
      if (activeTileId !== tileId) return;
      snapTile(tileId);
      setActiveTileId(null);
      event.currentTarget.releasePointerCapture(event.pointerId);
    },
    [activeTileId, snapTile],
  );

  const boardStyle: CSSProperties = {
    width: BOARD_SIZE_PX,
    height: BOARD_SIZE_PX,
  };

  const statusText =
    status === "loading"
      ? "Cutting tiles..."
      : "Upload an image to start your puzzle.";

  const isComplete =
    Boolean(imageSrc) && tiles.length > 0 && tiles.every((tile) => tile.locked);

  return (
    <div className="rounded-2xl bg-amber-50/80 p-4 shadow-inner shadow-stone-500/30">
      <div
        ref={boardRef}
        className="relative mx-auto overflow-hidden rounded-xl border-4 border-amber-200 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.65),rgba(214,194,167,0.8))] shadow-lg"
        style={boardStyle}
      >
        {previewImage && (
          <img
            src={previewImage}
            alt="Puzzle preview"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10"
          />
        )}

        {!imageSrc && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-stone-600">
            <span className="text-4xl">🧩</span>
            <p className="text-base font-medium">{statusText}</p>
            <p className="text-sm text-stone-500">
              Pieces will drop directly on this board.
            </p>
          </div>
        )}

        {imageSrc && tiles.length > 0 && (
          <div className="absolute inset-0">
            {tiles.map((tile) => (
              <div
                key={tile.id}
                role="button"
                tabIndex={0}
                aria-disabled={tile.locked}
                className={`absolute rounded-lg border border-white/60 bg-white shadow-lg transition-shadow ${
                  activeTileId === tile.id
                    ? "shadow-amber-500/60"
                    : tile.locked
                    ? "shadow-emerald-500/30"
                    : "shadow-stone-900/30"
                }`}
                style={{
                  width: tile.width,
                  height: tile.height,
                  transform: `translate(${tile.x}px, ${tile.y}px)`,
                  cursor: tile.locked ? "default" : "grab",
                  touchAction: "none",
                  userSelect: "none",
                }}
                onPointerDown={(e) => handlePointerDown(tile.id, e)}
                onPointerMove={(e) => handlePointerMove(tile.id, e)}
                onPointerUp={(e) => handlePointerUp(tile.id, e)}
                onPointerCancel={(e) => handlePointerUp(tile.id, e)}
              >
                <img
                  src={tile.dataUrl}
                  alt="Puzzle tile"
                  draggable={false}
                  className="pointer-events-none h-full w-full select-none rounded-md object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {(status === "loading" || (imageSrc && tiles.length === 0)) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/50 text-sm font-semibold text-stone-600">
            <span className="animate-pulse">✂️ {statusText}</span>
          </div>
        )}

        {isComplete && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-amber-100/40 backdrop-blur-[1px]">
            <div className="rounded-full bg-white/90 px-6 py-2 text-base font-semibold text-emerald-600 shadow-lg shadow-emerald-500/30">
              Puzzle Complete!
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-stone-500">
          {gridSize} × {gridSize}
        </div>
      </div>
    </div>
  );
}

async function sliceImageToTiles(imageSrc: string, gridSize: number) {
  const image = await loadImage(imageSrc);

  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = BOARD_SIZE_PX;
  baseCanvas.height = BOARD_SIZE_PX;
  const baseCtx = baseCanvas.getContext("2d");
  if (!baseCtx) throw new Error("Canvas context unavailable");

  baseCtx.fillStyle = "#d7c4a9";
  baseCtx.fillRect(0, 0, BOARD_SIZE_PX, BOARD_SIZE_PX);

  const scale = Math.max(
    BOARD_SIZE_PX / image.width,
    BOARD_SIZE_PX / image.height,
  );
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const offsetX = (BOARD_SIZE_PX - drawWidth) / 2;
  const offsetY = (BOARD_SIZE_PX - drawHeight) / 2;
  baseCtx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

  const tileSize = BOARD_SIZE_PX / gridSize;
  const tileCanvas = document.createElement("canvas");
  tileCanvas.width = tileSize;
  tileCanvas.height = tileSize;
  const tileCtx = tileCanvas.getContext("2d");
  if (!tileCtx) throw new Error("Tile context unavailable");

  const tiles: TileState[] = [];
  const scatterRangeX = Math.max(BOARD_SIZE_PX - tileSize - SCATTER_MARGIN * 2, 1);
  const scatterRangeY = Math.max(BOARD_SIZE_PX - tileSize - SCATTER_MARGIN * 2, 1);

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      tileCtx.clearRect(0, 0, tileSize, tileSize);
      tileCtx.drawImage(
        baseCanvas,
        col * tileSize,
        row * tileSize,
        tileSize,
        tileSize,
        0,
        0,
        tileSize,
        tileSize,
      );

      const dataUrl = tileCanvas.toDataURL("image/png");
      const rawX = SCATTER_MARGIN + Math.random() * scatterRangeX;
      const rawY = SCATTER_MARGIN + Math.random() * scatterRangeY;

      tiles.push({
        id: makeTileId(row, col),
        index: row * gridSize + col,
        targetX: col * tileSize,
        targetY: row * tileSize,
        x: Math.min(rawX, BOARD_SIZE_PX - tileSize),
        y: Math.min(rawY, BOARD_SIZE_PX - tileSize),
        width: tileSize,
        height: tileSize,
        imgX: col * tileSize,
        imgY: row * tileSize,
        locked: false,
        dataUrl,
      });
    }
  }

  return { tiles, preview: baseCanvas.toDataURL("image/png") };
}

function makeTileId(row: number, col: number) {
  const fallback = `${Date.now()}-${row}-${col}-${Math.random().toString(16).slice(2)}`;
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    try {
      return crypto.randomUUID();
    } catch {
      return fallback;
    }
  }
  return fallback;
}
