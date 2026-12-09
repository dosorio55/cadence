import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { getKeyboard } from '../lessons/[lessonId]/components/player/piano-geometry'
import { createNoteTrails } from './note-trails'

export const freePlayKeyboard = getKeyboard([])
const keysByPitch = new Map(freePlayKeyboard.keys.map((key) => [key.midi, key]))
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useNoteRoll(canvas: RefObject<HTMLCanvasElement | null>) {
  const frame = useRef<number | null>(null)
  const trails = useRef(createNoteTrails())

  const animate = useCallback(() => {
    if (frame.current !== null) {
      return
    }

    function draw(time: number) {
      frame.current = null
      const surface = canvas.current
      const context = surface?.getContext('2d')

      if (
        !surface ||
        !context ||
        !surface.clientWidth ||
        !surface.clientHeight ||
        reducedMotion()
      ) {
        return
      }

      const width = surface.clientWidth
      const height = surface.clientHeight
      const ratio = window.devicePixelRatio || 1
      const pixelWidth = Math.round(width * ratio)
      const pixelHeight = Math.round(height * ratio)

      if (surface.width !== pixelWidth || surface.height !== pixelHeight) {
        surface.width = pixelWidth
        surface.height = pixelHeight
      }

      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)

      const visible = trails.current.frame(time, height)
      const scale = width / freePlayKeyboard.width
      context.fillStyle = getComputedStyle(surface).color

      for (const { pitch, top, bottom, opacity } of visible) {
        const key = keysByPitch.get(pitch)

        if (!key) {
          continue
        }

        const inset = key.width * 0.12
        const barWidth = (key.width - 2 * inset) * scale
        context.globalAlpha = opacity
        context.beginPath()
        context.roundRect((key.x + inset) * scale, top, barWidth, bottom - top, 4)
        context.fill()
      }

      if (visible.length > 0) {
        frame.current = window.requestAnimationFrame(draw)
      }
    }

    frame.current = window.requestAnimationFrame(draw)
  }, [canvas])

  useEffect(
    () => () => {
      if (frame.current !== null) {
        window.cancelAnimationFrame(frame.current)
        frame.current = null
      }
    },
    []
  )

  const updateHeld = useCallback(
    (pitches: number[]) => {
      const reduced = reducedMotion()
      trails.current.updateHeld(reduced ? [] : pitches, performance.now())

      if (!reduced) {
        animate()
      }
    },
    [animate]
  )

  function tap(pitch: number) {
    if (reducedMotion()) {
      return
    }

    trails.current.tap(pitch, performance.now())
    animate()
  }

  return { updateHeld, tap }
}
