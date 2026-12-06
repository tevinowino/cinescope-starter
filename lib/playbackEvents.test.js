import { describe, expect, it } from "vitest";
import { extractPlaybackTime } from "./playbackEvents";

describe("extractPlaybackTime", () => {
  it("reads a flat currentTime/duration message", () => {
    expect(extractPlaybackTime({ currentTime: 120, duration: 6000 })).toEqual({
      positionSeconds: 120,
      durationSeconds: 6000,
    });
  });

  it("reads a wrapped player event delivered as a JSON string", () => {
    const message = JSON.stringify({ type: "PLAYER_EVENT", data: { event: "timeupdate", currentTime: 42, duration: 100 } });

    expect(extractPlaybackTime(message)).toEqual({ positionSeconds: 42, durationSeconds: 100 });
  });

  it("reads a progress object and reports unknown duration as 0", () => {
    expect(extractPlaybackTime({ progress: { watched: 33 } })).toEqual({ positionSeconds: 33, durationSeconds: 0 });
  });

  it("ignores messages without a playback position", () => {
    expect(extractPlaybackTime({ event: "ready" })).toBeNull();
    expect(extractPlaybackTime("not json")).toBeNull();
    expect(extractPlaybackTime(null)).toBeNull();
  });
});
