import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PianoKeyboard } from '@/components/piano-keyboard'
import { ThemeToggle } from '@/global/components/theme-toggle'
import { pitchName } from '../lessons/[lessonId]/components/player/piano-geometry'
import { detectPlayedChords } from './chords'
import { useLivePiano } from './use-live-piano'
import { useMidiInput } from './use-midi-input'
import { freePlayKeyboard, useNoteRoll } from './use-note-roll'

const pressedKey = { fill: 'var(--primary)', foreground: 'var(--primary-foreground)' }
const octaveKeys = freePlayKeyboard.keys.filter(({ midi }) => midi % 12 === 0)

const midiMessage = {
  scanning: 'Buscando MIDI…',
  ready: 'Sin entrada MIDI',
  unavailable: 'MIDI no disponible',
  denied: 'Permiso MIDI rechazado',
  failed: 'No se pudo buscar MIDI'
}

export default function FreePlayPage() {
  const audio = useLivePiano()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const roll = useNoteRoll(canvasRef)
  const midi = useMidiInput(audio.midiSampler, roll.updateHeld)
  const { inputs, inputId, heldNotes } = midi
  const scroll = useRef<HTMLDivElement>(null)
  const [chords, setChords] = useState<string[]>([])
  const highlights = new Map(heldNotes.map((pitch) => [pitch, pressedKey]))
  const [chord, ...alternatives] = chords

  useEffect(() => {
    const region = scroll.current

    if (region) {
      region.scrollLeft = (region.scrollWidth - region.clientWidth) / 2
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setChords(detectPlayedChords(heldNotes)), 55)
    return () => window.clearTimeout(timer)
  }, [heldNotes])

  return (
    <main className="relative isolate h-dvh min-h-72 overflow-hidden bg-background [--live-key-height:clamp(4.5rem,18dvh,12rem)]">
      <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex flex-col gap-3 sm:inset-x-3 sm:top-3">
        <header className="pointer-events-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-panel border border-border bg-surface px-3 py-2 shadow-sm">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-caption text-muted-foreground hover:text-foreground">
              ← Biblioteca
            </Link>
            <h1 className="font-display text-body leading-tight font-semibold">Práctica libre</h1>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            {inputId ? (
              <label className="flex min-w-0 items-center gap-2 text-caption">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
                <span className="sr-only">Entrada activa</span>
                <select
                  className="max-w-[13rem] min-w-0 rounded-control border border-border bg-surface px-2 py-1"
                  value={inputId}
                  onChange={(event) => midi.selectInput(event.target.value)}
                >
                  {inputs.map(({ id, name }, index) => (
                    <option key={id} value={id}>
                      {name || `Entrada MIDI ${index + 1}`}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p role="status" className="text-caption text-muted-foreground">
                {midiMessage[midi.status]}
              </p>
            )}
            {!inputId && midi.status !== 'scanning' && midi.status !== 'unavailable' && (
              <Button variant="ghost" onClick={midi.retry}>
                Volver a buscar
              </Button>
            )}
            <ThemeToggle />
          </div>
        </header>

        <section
          aria-labelledby="free-play-chord"
          className="pointer-events-auto max-h-[28dvh] w-max max-w-[min(100%,16rem)] self-end overflow-y-auto rounded-panel border border-border bg-surface px-3 py-2 shadow-sm sm:px-4 sm:py-3"
        >
          <h2 id="free-play-chord" className="text-caption text-muted-foreground">
            Acorde detectado
          </h2>
          <p className="font-mono text-title font-semibold">{chord || '—'}</p>
          {alternatives.length > 0 && (
            <p className="text-caption text-muted-foreground">
              También: <span className="font-mono">{alternatives.join(' · ')}</span>
            </p>
          )}
          {heldNotes.length > 0 && (
            <p className="mt-1 font-mono text-caption text-muted-foreground">
              <span className="sr-only">Notas: </span>
              {heldNotes.map(pitchName).join(' · ')}
            </p>
          )}
        </section>
      </div>

      <section
        aria-label="Sonido del piano"
        className="absolute inset-x-2 bottom-[calc(var(--live-key-height)+1.25rem)] z-10 mx-auto flex w-fit max-w-[calc(100%-1rem)] flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-panel border border-border bg-surface px-3 py-2 shadow-md"
      >
        <label htmlFor="free-play-volume" className="text-caption">
          Volumen
        </label>
        <input
          id="free-play-volume"
          type="range"
          min={0}
          max={150}
          value={audio.volume}
          aria-valuetext={`${audio.volume} %`}
          onChange={(event) => audio.changeVolume(event.currentTarget.valueAsNumber)}
          className="w-24 accent-primary sm:w-32"
        />
        <span className="w-11 font-mono text-caption">{audio.volume} %</span>
        {audio.status === 'loading' && (
          <span role="status" className="text-caption text-muted-foreground">
            Cargando piano…
          </span>
        )}
        {(audio.status === 'blocked' || audio.status === 'error') && (
          <Button variant="outline" onClick={() => void audio.activate()}>
            {audio.status === 'blocked' ? 'Habilitar sonido' : 'Reintentar sonido'}
          </Button>
        )}
        {audio.status === 'error' && (
          <p role="alert" className="w-full text-center text-caption text-destructive">
            No se pudo cargar el sonido del piano.
          </p>
        )}
      </section>

      <div
        ref={scroll}
        role="region"
        aria-label="Teclado de piano y notas en vivo; desplázate horizontalmente para ver los extremos"
        tabIndex={0}
        className="h-full overflow-x-auto overflow-y-hidden focus-visible:outline-ring"
      >
        <div className="flex h-full min-w-[640px] flex-col">
          <div className="relative min-h-0 flex-1 border-b border-border bg-linear-to-b from-background to-surface">
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${freePlayKeyboard.width} 100`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 size-full text-border"
            >
              {octaveKeys.map(({ midi, x }) => (
                <line
                  key={midi}
                  x1={x}
                  x2={x}
                  y1={0}
                  y2={100}
                  stroke="currentColor"
                  strokeOpacity={0.45}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full text-primary motion-reduce:invisible"
            />
          </div>
          <PianoKeyboard
            {...freePlayKeyboard}
            title="Teclado de práctica libre"
            description="Haz clic para tocar. También puedes recorrer las teclas con las flechas y tocar con Espacio o Enter."
            highlights={highlights}
            className="block h-[var(--live-key-height)] w-full shrink-0"
            onPlayKey={(pitch) => {
              roll.tap(pitch)
              void audio.playKey(pitch)
            }}
          />
        </div>
      </div>
    </main>
  )
}
