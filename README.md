# Cozy Canvas Puzzle

A Next.js 14 (App Router) playground that lets you upload any image and immediately turn it into a draggable 4 × 4 jigsaw-style puzzle. The UI focuses on a cozy wooden-board aesthetic built with Tailwind CSS and all puzzle logic currently runs entirely in the browser.

## Features
- **Image upload** – uses an object URL so nothing is sent to a server.
- **Automatic tiling** – the image is scaled into a 500 px board and sliced into equal square tiles.
- **Scatter + drag** – tiles spawn in random positions inside the board; drag with mouse or touch (pointer events with touch-action disabled for smoothness).
- **Snapping** – when a tile is released near its target position it locks into place.
- **Completion overlay** – once every tile is locked a celebratory badge fades in over the finished picture.
- **Responsive layout** – cozy landing page plus a `/play` screen with board + toolbar (Upload / Grid / Reset).

## Tech Stack
- [Next.js 14](https://nextjs.org/) with the App Router.
- TypeScript.
- Tailwind CSS (see `src/app/styles/globals.css`).
- Client-side canvas slicing (`src/components/PuzzleBoard.tsx`).

## Project Structure
```
src/
  app/
    page.tsx          // Landing CTA
    play/page.tsx     // Puzzle experience
    layout.tsx        // Fonts + global styles
    styles/globals.css
  components/
    ImageUploader.tsx
    GridSelector.tsx
    PuzzleBoard.tsx   // Core logic: canvas slicing, scattering, drag + snap
  lib/puzzle/
    loadImage.ts      // Utility for loading uploads into an HTMLImageElement
    type.ts           // PuzzleTile definition reused by the board
```

## Getting Started
```bash
npm install
npm run dev
```
Visit `http://localhost:3000`, click “Start a Puzzle,” upload an image, and drag the tiles until they snap into the frame.

## Notes & Next Steps
- Currently only 4 × 4 puzzles are exposed (UI scaffolding is ready for future sizes).
- Pieces are square; hook up `generatePieces` + mask atlases if you want curved edges again.
- Snapping just checks distance; there’s no grouping / multi-piece drag yet.
- Everything runs client-side, so uploads never leave the browser.

Have fun puzzling!
