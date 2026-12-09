type PianoOutput = {
  attack: (pitch: number, velocity: number) => void
  release: (pitch: number) => void
  showHeldNotes: (pitches: number[]) => void
}

export function createMidiKeyboard(output: PianoOutput) {
  const channels = Array.from({ length: 16 }, () => ({
    notes: new Map<number, boolean>(),
    sustain: false
  }))

  function showHeldNotes() {
    const held = new Set<number>()

    for (const { notes } of channels) {
      for (const [pitch, pressed] of notes) {
        if (pressed) {
          held.add(pitch)
        }
      }
    }

    output.showHeldNotes([...held].sort((a, b) => a - b))
  }

  function sounds(pitch: number) {
    return channels.some(({ notes }) => notes.has(pitch))
  }

  function receive(data: Uint8Array | null) {
    if (!data || data.length !== 3 || data[1] > 127 || data[2] > 127) {
      return
    }

    const [status, pitch, value] = data
    const command = status & 0xf0
    const channel = channels[status & 0x0f]

    if (command === 0x90 && value > 0) {
      if (sounds(pitch)) {
        output.release(pitch)
      }

      channel.notes.set(pitch, true)
      output.attack(pitch, value / 127)
      showHeldNotes()
    } else if (command === 0x80 || command === 0x90) {
      if (!channel.notes.get(pitch)) {
        return
      }

      if (channel.sustain) {
        channel.notes.set(pitch, false)
      } else {
        channel.notes.delete(pitch)
        if (!sounds(pitch)) {
          output.release(pitch)
        }
      }

      showHeldNotes()
    } else if (command === 0xb0 && (pitch === 64 || pitch === 120 || pitch === 123)) {
      if (pitch === 64) {
        channel.sustain = value >= 64
        if (channel.sustain) {
          return
        }
      }

      for (const [note, pressed] of channel.notes) {
        if (pitch === 64 && pressed) {
          continue
        }

        channel.notes.delete(note)
        if (!sounds(note)) {
          output.release(note)
        }
      }

      if (pitch !== 64) {
        showHeldNotes()
      }
    }
  }

  function reset() {
    const sounding = new Set(channels.flatMap(({ notes }) => [...notes.keys()]))

    for (const channel of channels) {
      channel.notes.clear()
      channel.sustain = false
    }

    for (const pitch of sounding) {
      output.release(pitch)
    }

    showHeldNotes()
  }

  return { receive, reset }
}
