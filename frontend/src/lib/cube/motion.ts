export type MoveSource =
  | "user"
  | "solution"
  | "solution-back"
  | "scramble"
  | "undo"
  | "redo";

/**
 * Playback cadence follows the reference animation: educational turns take
 * about a second, with a short orient/hold before a slow layer sweep.
 * Scrambles stay quick because they are not meant to be followed.
 */
export const MOVE_DURATION: Record<MoveSource, number> = {
  user: 760,
  solution: 960,
  "solution-back": 760,
  scramble: 82,
  undo: 700,
  redo: 700,
};

export interface MovePhases {
  /** Small whole-cube rock before the layer moves. */
  orient: number;
  /** Still frame while the guide is readable. */
  hold: number;
  /** Moment the layer starts turning. */
  turnStart: number;
  /** Duration of the layer sweep. */
  turnDuration: number;
}

/** Complete timing for one move, including its wall-clock completion deadline. */
export interface PlaybackTiming extends MovePhases {
  totalDuration: number;
}

/** Split an educational turn into orient, hold and turn phases. */
export function teachingPhases(duration: number, reducedMotion = false): MovePhases {
  if (reducedMotion || duration < 250) {
    return {
      orient: 0,
      hold: 0,
      turnStart: 0,
      turnDuration: Math.max(1, duration || 1),
    };
  }
  const orient = Math.min(220, Math.round(duration * 0.24));
  const hold = duration >= 700 ? 120 : 90;
  return {
    orient,
    hold,
    turnStart: orient + hold,
    turnDuration: Math.max(1, duration - orient - hold),
  };
}

/**
 * Resolve how a queued move should be shown. Reduced motion removes the
 * optional camera travel, rock and hold, but never collapses the layer sweep:
 * the physical turn is the information the learner came to see.
 */
export function playbackTiming(duration: number, reducedMotion = false): PlaybackTiming {
  return {
    totalDuration: duration,
    ...teachingPhases(duration, reducedMotion),
  };
}
