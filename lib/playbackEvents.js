// lib/playbackEvents.js
//
// Embedded players report progress to the page with postMessage, but each
// provider words the message differently. This reads the shapes we know of and
// ignores everything else:
//   { type: "PLAYER_EVENT", data: { event: "timeupdate", currentTime, duration } }
//   { event: "timeupdate", currentTime, duration }
//   { currentTime, duration }  /  { data: { currentTime, duration } }
//   { progress: { watched, duration } }
//   any of the above as a JSON string
//
// Returns { positionSeconds, durationSeconds } (duration 0 when not reported)
// or null when the message carries no playback position.

function asObject(data) {
  if (typeof data !== "string") return data && typeof data === "object" ? data : null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function positive(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

function readTimes(candidate) {
  if (!candidate || typeof candidate !== "object") return null;
  const position = positive(candidate.currentTime) ?? positive(candidate.progress?.watched);
  if (position === null) return null;
  return {
    positionSeconds: position,
    durationSeconds: positive(candidate.duration) ?? positive(candidate.progress?.duration) ?? 0,
  };
}

export function extractPlaybackTime(messageData) {
  const message = asObject(messageData);
  if (!message) return null;
  return readTimes(message) ?? readTimes(message.data) ?? null;
}
