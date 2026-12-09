import { detect } from '@tonaljs/chord-detect'
import { pitchName } from '../lessons/[lessonId]/components/player/piano-geometry.ts'

export function detectPlayedChords(pitches: number[]) {
  return detect(pitches.map((pitch) => pitchName(pitch).replace('♯', '#')))
}
