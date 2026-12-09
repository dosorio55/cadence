import { type ReactNode, useId } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  MetronomeIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  Settings01Icon,
  StopIcon
} from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { ThemeToggle } from '@/global/components/theme-toggle'
import type { Progression } from '../../types'
import { getTiming } from './playback-plan'
import type { useLessonPlayback } from './use-lesson-playback'

export function PlaybackControls({
  player,
  progression,
  navigation
}: {
  player: ReturnType<typeof useLessonPlayback>
  progression: Progression
  navigation: ReactNode
}) {
  const id = useId()
  const { beatUnit, beatsPerBar, totalBeats } = getTiming(progression)
  const position = Math.min(player.beat, totalBeats - 0.000001)
  const bar = Math.floor(position / beatsPerBar) + 1
  const pulse = Math.floor((position % beatsPerBar) / beatUnit) + 1
  const loading = player.status === 'loading'
  const playing = player.status === 'playing'
  const playLabel = loading
    ? 'Cargando piano…'
    : playing
      ? 'Pausar'
      : player.status === 'paused'
        ? 'Continuar'
        : 'Reproducir'

  return (
    <footer
      aria-label="Reproductor del ejemplo"
      className="lesson-dock border-t border-border bg-surface"
    >
      <progress
        aria-label="Posición en el ejemplo"
        value={player.beat}
        max={totalBeats}
        className="block h-1 w-full accent-primary"
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2 sm:px-4">
        <div className="flex shrink-0 items-center gap-1">
          <Button
            size="icon"
            aria-label={playLabel}
            title={playLabel}
            disabled={loading}
            onClick={() => (playing ? player.pause() : void player.play())}
          >
            <HugeiconsIcon
              icon={playing ? PauseIcon : PlayIcon}
              strokeWidth={2}
              aria-hidden="true"
            />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Detener"
            title="Detener"
            onClick={player.stop}
          >
            <HugeiconsIcon icon={StopIcon} strokeWidth={2} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Repetir ejemplo"
            title={progression.loopable ? 'Repetir ejemplo' : 'Este ejemplo no admite repetición'}
            aria-pressed={player.loop}
            className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            disabled={loading || !progression.loopable}
            onClick={() => player.changeLoop(!player.loop)}
          >
            <HugeiconsIcon icon={RepeatIcon} strokeWidth={2} aria-hidden="true" />
          </Button>
        </div>
        <div
          className="flex min-w-40 max-w-64 flex-1 items-center gap-3"
          title="BPM en negras. Cambiar tempo reinicia el ejemplo."
        >
          <Label htmlFor={`${id}-tempo`} className="shrink-0 whitespace-nowrap font-mono">
            {player.tempo} BPM
          </Label>
          <input
            id={`${id}-tempo`}
            aria-label="Tempo en negras por minuto"
            type="range"
            min="40"
            max="180"
            step="1"
            value={player.tempo}
            disabled={loading}
            onChange={(event) => player.changeTempo(Number(event.target.value))}
            className="min-w-0 flex-1 accent-primary"
          />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Metrónomo"
            title="Metrónomo"
            aria-pressed={player.metronome}
            className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            disabled={loading}
            onClick={() => player.changeMetronome(!player.metronome)}
          >
            <HugeiconsIcon icon={MetronomeIcon} strokeWidth={2} aria-hidden="true" />
          </Button>
          <span
            className="whitespace-nowrap font-mono text-caption"
            aria-label={`Compás ${bar} de ${progression.totalBars}, pulso ${pulse} de ${progression.timeSignature.numerator}`}
          >
            {bar}/{progression.totalBars} · {pulse}/{progression.timeSignature.numerator}
          </span>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Popover>
            <PopoverTrigger
              render={<Button variant="ghost" size="icon" />}
              aria-label="Ajustes del reproductor"
              title="Ajustes del reproductor"
            >
              <HugeiconsIcon icon={Settings01Icon} strokeWidth={2} aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="end"
              className="max-h-[calc(100dvh-3rem)] gap-4 overflow-y-auto p-4"
            >
              <PopoverTitle>Ajustes del reproductor</PopoverTitle>
              <Label htmlFor={`${id}-click-volume`}>
                Volumen del clic · {Math.round(player.clickVolume * 100)} %
              </Label>
              <input
                id={`${id}-click-volume`}
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={player.clickVolume}
                disabled={loading}
                onChange={(event) => player.changeClickVolume(Number(event.target.value))}
                className="w-full accent-primary"
              />
              <p className="text-caption text-muted-foreground">
                Un clic por figura del compás; el primero lleva acento. Cambiar el tempo reinicia el
                ejemplo.
              </p>
              <ThemeToggle />
              <details className="text-caption text-muted-foreground">
                <summary className="cursor-pointer">Sonido del piano y licencia</summary>
                <p className="mt-2">
                  Salamander Grand Piano — grabaciones de Alexander Holm, CC BY 3.0. Muestras MP3
                  distribuidas por Tone.js; reproducción con cambio de altura. El README original
                  acredita una versión reafinada por Markus Fiedler.
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <a
                    href="https://github.com/Tonejs/audio/tree/869b6f8d9cddb47d966238c012041480b1ce517a/salamander"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    Créditos y origen
                  </a>
                  <a
                    href="https://creativecommons.org/licenses/by/3.0/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    Licencia completa
                  </a>
                </div>
              </details>
            </PopoverContent>
          </Popover>
          {navigation}
        </div>
      </div>
      {loading && (
        <p role="status" className="px-4 pb-2 text-caption text-muted-foreground">
          Preparando muestras locales. No se necesita conexión a internet.
        </p>
      )}
      {player.error && (
        <p role="alert" className="px-4 pb-2 text-caption text-destructive">
          {player.error}
        </p>
      )}
    </footer>
  )
}
