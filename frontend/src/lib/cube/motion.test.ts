import { describe, expect, it } from "vitest";
import { MOVE_DURATION, playbackTiming, teachingPhases } from "./motion";

describe("playback motion", () => {
  it("uses a roughly one-second cadence for verified solution moves", () => {
    expect(MOVE_DURATION.solution).toBe(960);
    expect(MOVE_DURATION.scramble).toBeLessThan(100);
  });

  it("reserves most of an educational turn for the layer sweep", () => {
    const phases = teachingPhases(MOVE_DURATION.solution);

    expect(phases.orient).toBe(220);
    expect(phases.hold).toBe(120);
    expect(phases.turnStart).toBe(340);
    expect(phases.turnDuration).toBe(620);
  });

  it("skips orient and hold for scrambles and reduced motion", () => {
    expect(teachingPhases(MOVE_DURATION.scramble)).toEqual({
      orient: 0,
      hold: 0,
      turnStart: 0,
      turnDuration: 82,
    });
    expect(teachingPhases(MOVE_DURATION.solution, true)).toEqual({
      orient: 0,
      hold: 0,
      turnStart: 0,
      turnDuration: 960,
    });
  });

  it("keeps the layer sweep visible when reduced motion is requested", () => {
    const timing = playbackTiming(MOVE_DURATION.solution, true);

    expect(timing.totalDuration).toBe(MOVE_DURATION.solution);
    expect(timing.orient).toBe(0);
    expect(timing.hold).toBe(0);
    expect(timing.turnStart).toBe(0);
    expect(timing.turnDuration).toBe(MOVE_DURATION.solution);
  });
});
