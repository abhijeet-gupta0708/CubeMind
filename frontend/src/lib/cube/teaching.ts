import { cubieAt, stickerForWorldNormal } from "./cubie";
import { FACE_COLOR_NAMES, FACE_COLORS, FACE_NAMES } from "./types";
import type { CubeState, Face, Move, MoveFace, Vec3 } from "./types";

/** Camera angles that keep a reference face toward the learner. */
export interface TeachingView {
  /** Radians around the vertical axis. 0 looks at the front face. */
  theta: number;
  /** Radians from the positive vertical axis. PI / 2 is eye level. */
  phi: number;
}

/**
 * One fixed three-quarter frame for every teaching move: about 32 degrees of
 * yaw and 22 degrees looking down onto the cube. The camera returns to this
 * frame for an educational turn instead of orbiting to each moving face, so
 * the cube stays composed in the same place on the stage.
 */
export const TEACHING_VIEW: TeachingView = { theta: 0.56, phi: 1.18 };

interface MoveTeachingBase {
  /** The face kept toward the learner before the turn. */
  referenceFace: Face;
  /** The layer that physically rotates. */
  layerName: string;
}

export const MOVE_TEACHING: Record<MoveFace, MoveTeachingBase> = {
  U: { referenceFace: "F", layerName: "Upper layer" },
  D: { referenceFace: "F", layerName: "Lower layer" },
  R: { referenceFace: "F", layerName: "Right layer" },
  L: { referenceFace: "F", layerName: "Left layer" },
  F: { referenceFace: "F", layerName: "Front layer" },
  B: { referenceFace: "F", layerName: "Back layer" },
  M: { referenceFace: "F", layerName: "Middle slice" },
  E: { referenceFace: "F", layerName: "Equator slice" },
  S: { referenceFace: "F", layerName: "Standing slice" },
  x: { referenceFace: "F", layerName: "Whole cube (x)" },
  y: { referenceFace: "F", layerName: "Whole cube (y)" },
  z: { referenceFace: "F", layerName: "Whole cube (z)" },
};

const FACE_NORMALS: Record<Face, Vec3> = {
  U: [0, 1, 0],
  R: [1, 0, 0],
  F: [0, 0, 1],
  D: [0, -1, 0],
  L: [-1, 0, 0],
  B: [0, 0, -1],
};

/** Colour used for a notation chip, including slices and whole-cube turns. */
const MOVE_CHIP_FACE: Record<MoveFace, Face> = {
  U: "U",
  D: "D",
  L: "L",
  R: "R",
  F: "F",
  B: "B",
  M: "L",
  E: "D",
  S: "F",
  x: "R",
  y: "U",
  z: "F",
};

export function moveColorHex(face: MoveFace): string {
  return FACE_COLORS[MOVE_CHIP_FACE[face]];
}

/** Readable text colour for a filled notation chip. */
export function moveInkHex(face: MoveFace): string {
  return MOVE_CHIP_FACE[face] === "B" ? "#ffffff" : "#0b0d0c";
}

export interface MoveTeaching extends MoveTeachingBase {
  /** Colour currently on the reference face, after all previous moves. */
  referenceColor: Face;
  referenceColorName: string;
  referenceColorHex: string;
  referenceFaceName: string;
  /** Colour of the move's notation chip. */
  moveColorHex: string;
  /** Human-readable turn direction for the current amount. */
  direction: string;
  /** Compact visual cue for the direction. */
  arrow: "↻" | "↺" | "⇄";
  /** One-line instruction for screen readers and the stage guide. */
  instruction: string;
}

/**
 * Resolves a move into the face to show the learner and the colour currently
 * on that face. Whole-cube rotations move the centre stickers, so the colour
 * is read from the supplied state rather than hard-coded to the face letter.
 */
export function teachingForMove(cube: CubeState, move: Move): MoveTeaching {
  const base = MOVE_TEACHING[move.face];
  const normal = FACE_NORMALS[base.referenceFace];
  const center = cubieAt(cube, normal);
  const color = center
    ? stickerForWorldNormal(center, normal) ?? base.referenceFace
    : base.referenceFace;

  const direction =
    move.amount === 2 ? "half turn" : move.amount === 3 ? "counter-clockwise" : "clockwise";
  const arrow = move.amount === 2 ? "⇄" : move.amount === 3 ? "↺" : "↻";
  const referenceFaceName = FACE_NAMES[base.referenceFace];

  return {
    ...base,
    referenceColor: color,
    referenceColorName: FACE_COLOR_NAMES[color],
    referenceColorHex: FACE_COLORS[color],
    referenceFaceName,
    moveColorHex: moveColorHex(move.face),
    direction,
    arrow,
    instruction: `Keep ${FACE_COLOR_NAMES[color]} facing you. ${base.layerName} ${direction}.`,
  };
}
