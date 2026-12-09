import assert from 'node:assert/strict'
import test from 'node:test'
import { getLesson } from '../src/main/curriculum.ts'
import { getCurriculumLibrary } from '../src/main/curriculum-library.ts'
import { getTiming } from '../src/renderer/src/app/lessons/[lessonId]/components/player/playback-plan.ts'

const lesson = getLesson('lesson-accompaniment-016')
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7)

test('advanced jazz lesson is discoverable and all six levels contain playable, distinct music', () => {
  const entry = getCurriculumLibrary()
    .find((category) => category.id === 'cat-accompaniment')
    .lessons.find((item) => item.id === lesson.id)

  assert.equal(entry.href, `/lessons/${lesson.id}`)
  assert.equal(entry.orderInCategory, 16)
  assert.equal(lesson.difficulty, 10)
  assert.equal(lesson.stages.length, 6)

  const signatures = new Set()

  for (const [index, stage] of lesson.stages.entries()) {
    assert.ok(stage.title.startsWith(`Nivel ${index + 10} —`))
    assert.equal(stage.progressions.length, 1)

    const example = stage.progressions[0]
    const { totalBeats } = getTiming(example)
    const pitchEnds = new Map()
    let chordEnd = 0

    assert.equal(example.kind, 'primary')
    assert.equal(example.style, 'jazz')
    assert.ok(example.chords.some((chord) => chord.symbol === 'D♭13'))
    assert.ok(example.chords.some((chord) => chord.symbol === 'G7alt'))
    assert.ok(example.notes.some((note) => note.hand === 'left'))
    assert.ok(example.notes.some((note) => note.hand === 'right'))

    for (const chord of example.chords) {
      close(chord.startBeat, chordEnd)
      assert.ok(chord.durationBeats > 0)
      chordEnd += chord.durationBeats
    }

    close(chordEnd, totalBeats)

    for (const note of example.notes) {
      assert.equal(note.progressionId, example.id)
      assert.ok(note.midi >= 21 && note.midi <= 108)
      assert.ok(note.durationBeats > 0)
      assert.ok(note.startBeat >= (pitchEnds.get(note.midi) ?? 0) - 1e-7)
      assert.ok(note.startBeat + note.durationBeats <= totalBeats + 1e-7)
      pitchEnds.set(note.midi, note.startBeat + note.durationBeats)
    }

    signatures.add(
      JSON.stringify(
        example.notes.map(({ midi, startBeat, durationBeats }) => [midi, startBeat, durationBeats])
      )
    )
  }

  assert.equal(signatures.size, 6)
  assert.deepEqual(
    lesson.stages[0].progressions[0].notes
      .filter((note) => note.startBeat === 0)
      .map((note) => note.midi),
    [53, 60, 64, 69, 74]
  )
})

test('jazz playback encodes swing, hand independence, anticipations, color changes and a final form', () => {
  const examples = lesson.stages.map((stage) => stage.progressions[0])
  const separated = examples[1]

  close(separated.notes.find((note) => note.hand === 'right').startBeat, 2 / 3)
  assert.ok(
    separated.notes.some(
      (note) => note.hand === 'left' && note.startBeat === 0 && note.durationBeats > 1
    )
  )
  assert.ok(!separated.notes.some((note) => note.startBeat === 0.5))

  for (const example of [examples[2], examples[3], examples[4], examples[5]]) {
    close(example.chords[1].startBeat, 5 / 3)
    assert.ok(example.notes.some((note) => Math.abs(note.startBeat - 5 / 3) < 1e-7))
  }

  assert.ok(!examples[2].notes.some((note) => note.startBeat === 2))
  assert.ok(!examples[3].notes.some((note) => note.startBeat === 4))
  assert.ok(examples[4].chords.some((chord) => chord.symbol === 'Cmaj13'))
  assert.ok(examples[4].notes.some((note) => note.midi === 72 && note.startBeat === 0))
  assert.ok(
    examples[4].notes.some((note) => note.midi === 74 && Math.abs(note.startBeat - 2 / 3) < 1e-7)
  )

  const final = examples[5]
  assert.equal(final.bpm, 115)
  assert.equal(final.totalBars, 33)
  assert.equal(final.loopable, false)
  assert.ok(
    !final.notes.some((note) => note.startBeat < 76 && note.startBeat + note.durationBeats > 72)
  )
  assert.ok(final.notes.some((note) => note.startBeat > 76 && note.startBeat < 80))
  assert.equal(final.chords.at(-1).symbol, 'C6/9')
  assert.equal(final.chords.at(-1).startBeat, 128)
  assert.ok(final.notes.some((note) => note.startBeat === 128))
})
