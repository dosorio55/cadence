import assert from 'node:assert/strict'
import { test } from 'node:test'
import { detectPlayedChords } from '../src/renderer/src/app/free-play/chords.ts'
import { createMidiKeyboard } from '../src/renderer/src/app/free-play/midi-keyboard.ts'
import { createNoteTrails } from '../src/renderer/src/app/free-play/note-trails.ts'

test('live MIDI notes retain their bass and yield alternate chord names', () => {
  let held = []
  const attacks = []
  const keyboard = createMidiKeyboard({
    attack: (...args) => attacks.push(args),
    release: () => {},
    showHeldNotes: (notes) => {
      held = notes
    }
  })

  for (const pitch of [73, 68, 71, 64, 76]) {
    keyboard.receive(Uint8Array.of(0x90, pitch, 100))
  }

  assert.deepEqual(held, [64, 68, 71, 73, 76])
  assert.deepEqual(attacks[0], [73, 100 / 127])
  assert.deepEqual(detectPlayedChords(held).slice(0, 2), ['E6', 'C#m7/E'])
  assert.equal(detectPlayedChords([67, 72, 64])[0], 'CM/E')
  assert.deepEqual(detectPlayedChords([60]), [])
})

test('the sustain pedal preserves sound but not released keys; reset clears both', () => {
  let held = []
  const releases = []
  const keyboard = createMidiKeyboard({
    attack: () => {},
    release: (note) => releases.push(note),
    showHeldNotes: (notes) => {
      held = notes
    }
  })
  const send = (...data) => keyboard.receive(Uint8Array.of(...data))

  send(0x90, 60, 127)
  send(0x90, 64, 90)
  send(0xb0, 64, 127)
  send(0x90, 60, 0)
  assert.deepEqual(held, [64])
  assert.deepEqual(releases, [])

  send(0xb0, 64, 0)
  assert.deepEqual(releases, [60])
  send(0x81, 64, 100)
  assert.deepEqual(held, [64])

  keyboard.reset()
  assert.deepEqual(releases, [60, 64])
  assert.deepEqual(held, [])
})

test('live note trails grow while held, rise on release, and retain short taps', () => {
  const roll = createNoteTrails()
  roll.updateHeld([60], 0)

  const [pressed] = roll.frame(50, 340)
  const [held] = roll.frame(300, 340)
  assert.equal(pressed.bottom, 340)
  assert.equal(held.bottom, 340)
  assert.ok(held.top < pressed.top)

  roll.updateHeld([], 300)
  roll.updateHeld([64], 350)
  roll.updateHeld([], 351)
  roll.tap(67, 400)

  const [released, quickTap, screenTap] = roll.frame(450, 340)
  assert.ok(released.bottom < held.bottom)
  assert.ok(released.opacity < held.opacity)
  assert.ok(quickTap.bottom - quickTap.top >= 6)
  assert.equal(screenTap.bottom, 340)
  assert.deepEqual(roll.frame(5000, 340), [])
})
