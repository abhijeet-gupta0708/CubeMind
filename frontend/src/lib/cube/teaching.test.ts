import { describe, expect, it } from "vitest";
import { createSolvedCube } from "./cubie";
import { applyMove, parseMove } from "./moves";
import { MOVE_TEACHING, TEACHING_VIEW, moveColorHex, teachingForMove } from "./teaching";

describe("move teaching guide", () => {
  it("keeps the front face as the reference for outer layer moves", () => {
    const solved = createSolvedCube();
    const teaching = teachingForMove(solved, parseMove("R"));

    expect(teaching.referenceFace).toBe("F");
    expect(teaching.referenceColor).toBe("F");
    expect(teaching.referenceColorName).toBe("Green");
    expect(teaching.layerName).toBe("Right layer");
    expect(teaching.direction).toBe("clockwise");
    expect(teaching.arrow).toBe("↻");
  });

  it("reads the current centre colour after a whole-cube rotation", () => {
    const rotated = applyMove(createSolvedCube(), parseMove("y"));
    const teaching = teachingForMove(rotated, parseMove("R"));

    expect(teaching.referenceColor).toBe("R");
    expect(teaching.referenceColorName).toBe("Red");
    expect(teaching.instruction).toContain("Keep Red facing you");
    expect(teaching.instruction).toContain("Right layer clockwise");
  });

  it("describes prime and half turns without changing the target layer", () => {
    const solved = createSolvedCube();
    const prime = teachingForMove(solved, parseMove("R'"));
    const half = teachingForMove(solved, parseMove("R2"));

    expect(prime.arrow).toBe("↺");
    expect(prime.direction).toBe("counter-clockwise");
    expect(half.arrow).toBe("⇄");
    expect(half.direction).toBe("half turn");
    expect(half.layerName).toBe("Right layer");
  });

  it("uses one fixed three-quarter frame for every move", () => {
    expect(TEACHING_VIEW.theta).toBeCloseTo(0.56, 5);
    expect(TEACHING_VIEW.phi).toBeCloseTo(1.18, 5);
    expect(MOVE_TEACHING.B.referenceFace).toBe("F");
    expect(teachingForMove(createSolvedCube(), parseMove("B")).layerName).toBe("Back layer");
  });

  it("colours notation chips by move face, including slices", () => {
    expect(moveColorHex("R")).toBe("#e5484d");
    expect(moveColorHex("M")).toBe("#f0782a");
    expect(teachingForMove(createSolvedCube(), parseMove("D2")).moveColorHex).toBe("#f2d024");
  });
});
