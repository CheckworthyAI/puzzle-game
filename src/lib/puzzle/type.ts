export interface PuzzleTile {
  index: number;          // original index in the grid (row-major)
  // target (correct) position on the canvas
  targetX: number;
  targetY: number;

  // current draggable position on the canvas
  x: number;
  y: number;

  width: number;
  height: number;

  // source rectangle on the image
  imgX: number;
  imgY: number;

  // locked once snapped to the correct place
  locked?: boolean;
}
