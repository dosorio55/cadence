import { useId, useRef, useState } from 'react'
import { getKeyboard, pitchName } from '@/app/lessons/[lessonId]/components/player/piano-geometry'

type KeyHighlight = { fill: string; foreground: string }

export function PianoKeyboard({
  keys,
  width,
  title,
  description,
  highlights,
  onPlayKey,
  className = 'lesson-keyboard'
}: ReturnType<typeof getKeyboard> & {
  title: string
  description: string
  highlights: ReadonlyMap<number, KeyHighlight>
  onPlayKey?: (pitch: number) => void
  className?: string
}) {
  const id = useId()
  const piano = useRef<SVGSVGElement>(null)
  const [focusedPitch, setFocusedPitch] = useState(60)
  const tabPitch = keys.some(({ midi }) => midi === focusedPitch) ? focusedPitch : 60

  return (
    <svg
      ref={piano}
      role={onPlayKey ? 'group' : 'img'}
      aria-labelledby={`${id}-title ${id}-description`}
      viewBox={`0 0 ${width} 100`}
      className={className}
      preserveAspectRatio="none"
    >
      <title id={`${id}-title`}>{title}</title>
      <desc id={`${id}-description`}>{description}</desc>
      {[...keys.filter((key) => !key.black), ...keys.filter((key) => key.black)].map((key) => {
        const highlight = highlights.get(key.midi)
        const height = key.black ? 62 : 98

        return (
          <g key={key.midi}>
            <rect
              x={key.x}
              y={0}
              width={key.width}
              height={height}
              fill={highlight?.fill ?? (key.black ? 'var(--piano-black)' : 'var(--piano-white)')}
              stroke="var(--border)"
              style={{ rx: 'var(--radius-control)' }}
            />
            {key.midi % 12 === 0 && (
              <text
                x={key.x + key.width / 2}
                y={86}
                textAnchor="middle"
                fill={highlight?.foreground ?? 'var(--piano-key-label)'}
                className="font-mono text-label"
              >
                {pitchName(key.midi)}
              </text>
            )}
            {onPlayKey && (
              <foreignObject x={key.x} y={0} width={key.width} height={height}>
                <button
                  type="button"
                  data-piano-key={key.midi}
                  aria-label={pitchName(key.midi)}
                  tabIndex={key.midi === tabPitch ? 0 : -1}
                  className="block size-full cursor-pointer rounded-control bg-transparent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-primary/50"
                  onClick={() => onPlayKey(key.midi)}
                  onFocus={() => setFocusedPitch(key.midi)}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
                      return
                    }

                    event.preventDefault()
                    const next = key.midi + (event.key === 'ArrowRight' ? 1 : -1)
                    piano.current
                      ?.querySelector<HTMLButtonElement>(`[data-piano-key="${next}"]`)
                      ?.focus()
                  }}
                />
              </foreignObject>
            )}
          </g>
        )
      })}
    </svg>
  )
}
