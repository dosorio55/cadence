import { useCallback, useEffect, useRef, useState } from 'react'
import { Context, Gain, Limiter, Sampler } from 'tone'
import { loadPianoSamples } from '../lessons/[lessonId]/components/player/piano-samples'
import { midiFrequency } from '../lessons/[lessonId]/components/player/playback-plan'

type PianoAudio = { midi: Sampler; preview: Sampler }
type Activation = {
  controller: AbortController
  context?: Context
  audio?: Promise<PianoAudio | null>
}

export function useLivePiano() {
  const activation = useRef<Activation | null>(null)
  const midiSampler = useRef<Sampler | null>(null)
  const gain = useRef<Gain | null>(null)
  const volumeLevel = useRef(100)
  const [volume, setVolume] = useState(100)
  const [status, setStatus] = useState<'loading' | 'blocked' | 'error' | 'ready'>('loading')

  const activate = useCallback(async () => {
    const current = activation.current

    if (current && !current.controller.signal.aborted) {
      if (current.context?.state === 'suspended') {
        void current.context.resume().catch(() => {})
      }

      return current.audio
    }

    const controller = new AbortController()
    const { signal } = controller
    const session: Activation = { controller }
    activation.current = session
    setStatus('loading')

    async function startAudio() {
      try {
        const context = new Context({ latencyHint: 'interactive', lookAhead: 0 })
        session.context = context
        const cleanup: (() => void)[] = [() => context.dispose()]

        signal.addEventListener(
          'abort',
          () => {
            midiSampler.current = null
            gain.current = null
            for (const dispose of cleanup.reverse()) {
              dispose()
            }
          },
          { once: true }
        )

        const [, samples] = await Promise.all([
          context.resume(),
          loadPianoSamples(context, signal).then((samples) => {
            if (!signal.aborted && context.state === 'suspended') {
              setStatus('blocked')
            }

            return samples
          })
        ])
        signal.throwIfAborted()

        const limiter = new Limiter({ context, threshold: -1 }).toDestination()
        cleanup.push(() => limiter.dispose())

        const master = new Gain({ context, gain: volumeLevel.current / 100 }).connect(limiter)
        gain.current = master
        cleanup.push(() => master.dispose())

        function createSampler() {
          const sampler = new Sampler({
            context,
            urls: samples,
            attack: 0.005,
            release: 0.15
          }).connect(master)
          cleanup.push(() => sampler.dispose())
          return sampler
        }

        const midi = createSampler()
        const preview = createSampler()
        midiSampler.current = midi
        setStatus('ready')
        return { midi, preview }
      } catch {
        if (!signal.aborted) {
          controller.abort()
          setStatus('error')
        }

        return null
      }
    }

    session.audio = startAudio()
    return session.audio
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!activation.current) {
        void activate()
      }
    }, 0)

    return () => {
      window.clearTimeout(timer)
      activation.current?.controller.abort()
      activation.current = null
    }
  }, [activate])

  function changeVolume(level: number) {
    volumeLevel.current = level
    setVolume(level)
    gain.current?.gain.rampTo(level / 100, 0.03)
  }

  async function playKey(pitch: number) {
    const audio = await activate()

    if (audio && midiSampler.current === audio.midi) {
      audio.preview.triggerAttackRelease(midiFrequency(pitch), 0.22, undefined, 0.75)
    }
  }

  return { activate, playKey, status, midiSampler, volume, changeVolume }
}
