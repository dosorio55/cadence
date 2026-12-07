import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Progression, Stage } from '../types'

export function LessonExample({
  stage,
  progression,
  stageHref,
  currentBeat
}: {
  stage: Stage
  progression: Progression
  stageHref: string
  currentBeat?: number
}) {
  const currentChord =
    currentBeat === undefined
      ? undefined
      : progression.chords.find(
          (chord) =>
            currentBeat >= chord.startBeat && currentBeat < chord.startBeat + chord.durationBeats
        )

  return (
    <section aria-labelledby="example-heading" className="min-w-0 shrink-0 space-y-2">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h2
          id="example-heading"
          className="truncate text-caption text-muted-foreground"
          title={progression.title}
        >
          {progression.title} · {progression.keyTonic}{' '}
          {progression.keyMode === 'major'
            ? 'mayor'
            : progression.keyMode === 'minor'
              ? 'menor'
              : progression.keyMode}{' '}
          · {progression.timeSignature.numerator}/{progression.timeSignature.denominator}
        </h2>
        {stage.progressions.length > 1 && (
          <nav
            aria-label="Ejemplos de esta etapa"
            className="flex max-w-1/2 shrink-0 gap-1 overflow-x-auto"
          >
            {stage.progressions.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={item.id === progression.id ? 'secondary' : 'ghost'}
                render={<Link to={`${stageHref}&example=${item.id}`} />}
                nativeButton={false}
                className="shrink-0"
                aria-current={item.id === progression.id ? 'true' : undefined}
              >
                {item.kind === 'primary' ? 'Principal' : item.title}
              </Button>
            ))}
          </nav>
        )}
      </div>
      <ol aria-label="Secuencia armónica" className="flex gap-3 overflow-x-auto py-1">
        {progression.chords.map((chord) => (
          <li
            key={chord.id}
            aria-current={currentChord?.id === chord.id ? 'true' : undefined}
            title={`Beat ${chord.startBeat} · ${chord.durationBeats} negras. Beats contados desde 0.`}
            className="w-44 shrink-0"
          >
            <Card
              size="sm"
              className={`h-full ${currentChord?.id === chord.id ? 'ring-2 ring-primary' : ''}`}
            >
              <CardContent>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-title font-semibold">{chord.symbol}</span>
                  <span className="text-caption text-primary">{chord.function}</span>
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-3 text-caption">
                  <div>
                    <dt className="text-muted-foreground">Inicio</dt>
                    <dd className="font-mono">Beat {chord.startBeat}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Duración</dt>
                    <dd className="font-mono">{chord.durationBeats} negras</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}
