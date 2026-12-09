type Trail = { pitch: number; start: number; end?: number }

const travelTime = 3400

export function createNoteTrails() {
  const held = new Map<number, Trail>()
  let trails: Trail[] = []

  function updateHeld(pitches: number[], time: number) {
    const next = new Set(pitches)

    for (const [pitch, trail] of held) {
      if (!next.has(pitch)) {
        trail.end = time
        held.delete(pitch)
      }
    }

    for (const pitch of next) {
      if (!held.has(pitch)) {
        const trail = { pitch, start: time }
        held.set(pitch, trail)
        trails.push(trail)
      }
    }
  }

  function tap(pitch: number, time: number) {
    trails.push({ pitch, start: time, end: time + 220 })
  }

  function frame(time: number, height: number) {
    trails = trails.filter(({ end }) => end === undefined || time - end < travelTime)

    return trails.map(({ pitch, start, end }) => {
      const age = Math.max(0, time - (end ?? time))
      const bottom = height * (1 - age / travelTime)
      const top = Math.max(0, height * (1 - (time - start) / travelTime))

      return {
        pitch,
        bottom,
        top: Math.min(top, bottom - 6),
        opacity: end === undefined || time < end ? 1 : 0.75 * (1 - age / travelTime)
      }
    })
  }

  return { updateHeld, tap, frame }
}
