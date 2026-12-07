import type { Stage } from '../types'

export function StageInstructions({ stage, totalStages }: { stage: Stage; totalStages: number }) {
  return (
    <section aria-labelledby="stage-heading" className="min-w-0 flex-1">
      <h1
        id="stage-heading"
        className="truncate font-display text-title font-semibold"
        title={stage.title}
      >
        <span className="mr-2 font-mono text-caption text-muted-foreground">
          {stage.order}/{totalStages}
        </span>
        {stage.title}
      </h1>
      <p className="line-clamp-2 text-caption text-muted-foreground" title={stage.task}>
        {stage.task}
      </p>
    </section>
  )
}
