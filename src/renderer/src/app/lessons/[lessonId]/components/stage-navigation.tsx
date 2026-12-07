import { ArrowLeft01Icon, ArrowRight01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'

export function StageNavigation({
  previousHref,
  nextHref,
  stageOrder,
  totalStages
}: {
  previousHref?: string
  nextHref?: string
  stageOrder: number
  totalStages: number
}) {
  return (
    <nav aria-label="Navegar etapas" className="flex shrink-0 items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        render={<Link to={previousHref ?? '/'} />}
        nativeButton={false}
        aria-label={previousHref ? 'Etapa anterior' : 'Volver a la biblioteca'}
        title={previousHref ? 'Etapa anterior' : 'Volver a la biblioteca'}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} aria-hidden="true" />
      </Button>
      <span
        className="whitespace-nowrap font-mono text-caption"
        aria-label={`Etapa ${stageOrder} de ${totalStages}`}
      >
        {stageOrder}/{totalStages}
      </span>
      {nextHref ? (
        <Button
          variant="ghost"
          size="icon"
          render={<Link to={nextHref} />}
          nativeButton={false}
          aria-label="Siguiente etapa"
          title="Siguiente etapa"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" />
        </Button>
      ) : (
        <Popover>
          <PopoverTrigger
            render={<Button variant="ghost" size="icon" />}
            aria-label="Terminar repaso"
            title="Terminar repaso"
          >
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent side="top" align="end" className="p-4">
            <PopoverTitle>Llegaste al final del recorrido.</PopoverTitle>
            <p className="text-caption text-muted-foreground">
              Puedes repetir cualquier etapa. Este repaso no acredita dominio ni guarda progreso.
            </p>
            <Button variant="link" render={<Link to="/" />} nativeButton={false}>
              Volver a la biblioteca
            </Button>
          </PopoverContent>
        </Popover>
      )}
    </nav>
  )
}
