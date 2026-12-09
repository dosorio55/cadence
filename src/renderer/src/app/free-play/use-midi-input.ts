import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Sampler } from 'tone'
import { midiFrequency } from '../lessons/[lessonId]/components/player/playback-plan'
import { createMidiKeyboard } from './midi-keyboard'

export function useMidiInput(
  sampler: RefObject<Sampler | null>,
  onHeldNotes: (pitches: number[]) => void
) {
  const inputPicker = useRef<((id: string) => void) | null>(null)
  const [inputs, setInputs] = useState<MIDIInput[]>([])
  const [inputId, setInputId] = useState('')
  const [heldNotes, setHeldNotes] = useState<number[]>([])
  const [status, setStatus] = useState<'scanning' | 'ready' | 'unavailable' | 'denied' | 'failed'>(
    'scanning'
  )
  const [scan, setScan] = useState(0)

  useEffect(() => {
    let disposed = false
    let access: MIDIAccess | undefined
    let activeInput: MIDIInput | undefined
    let preferredId = ''

    const keyboard = createMidiKeyboard({
      attack: (pitch, velocity) =>
        sampler.current?.triggerAttack(midiFrequency(pitch), undefined, velocity),
      release: (pitch) => sampler.current?.triggerRelease(midiFrequency(pitch)),
      showHeldNotes: (pitches) => {
        setHeldNotes(pitches)
        onHeldNotes(pitches)
      }
    })

    function detachInput() {
      if (activeInput) {
        const previousInput = activeInput
        activeInput = undefined
        previousInput.onmidimessage = null
        void previousInput.close().catch(() => {})
      }
    }

    function syncInputs() {
      if (!access || disposed) {
        return
      }

      // ALSA can expose this loopback even when no controller is plugged in.
      const available = Array.from(access.inputs.values()).filter(
        (input) => input.state === 'connected' && !/^Midi Through Port-\d+$/.test(input.name ?? '')
      )
      const next = available.find((input) => input.id === preferredId) ?? available[0]

      if (next !== activeInput) {
        detachInput()
        keyboard.reset()
        activeInput = next

        if (next) {
          next.onmidimessage = ({ data }) => keyboard.receive(data)
        }
      }

      setInputs(available)
      setInputId(next?.id ?? '')
    }

    async function scanInputs() {
      if (!navigator.requestMIDIAccess) {
        setStatus('unavailable')
        return
      }

      try {
        const result = await navigator.requestMIDIAccess({ sysex: false })
        if (disposed) {
          return
        }

        access = result
        inputPicker.current = (id) => {
          preferredId = id
          syncInputs()
        }
        access.onstatechange = syncInputs
        syncInputs()
        setStatus('ready')
      } catch (cause) {
        if (!disposed) {
          const denied =
            cause instanceof Error &&
            (cause.name === 'NotAllowedError' || cause.name === 'SecurityError')
          setStatus(denied ? 'denied' : 'failed')
        }
      }
    }

    void scanInputs()

    return () => {
      disposed = true
      if (access) {
        access.onstatechange = null
      }

      inputPicker.current = null
      detachInput()
    }
  }, [sampler, onHeldNotes, scan])

  return {
    status,
    inputs,
    inputId,
    heldNotes,
    selectInput: (id: string) => inputPicker.current?.(id),
    retry: () => {
      setStatus('scanning')
      setScan((value) => value + 1)
    }
  }
}
