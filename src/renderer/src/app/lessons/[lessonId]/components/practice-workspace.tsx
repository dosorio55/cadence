import {
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { type ReactNode, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet'

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia('(min-width: 1024px)')
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isWide() {
  return window.matchMedia('(min-width: 1024px)').matches
}

export function PracticeWorkspace({
  stages,
  guidance,
  heading,
  children
}: {
  stages: ReactNode
  guidance: ReactNode
  heading: ReactNode
  children: ReactNode
}) {
  const wide = useSyncExternalStore(subscribeToWidth, isWide, () => true)
  const [showStages, setShowStages] = useState(wide)
  const [showGuidance, setShowGuidance] = useState(false)
  const [mobilePanel, setMobilePanel] = useState<'stages' | 'guidance' | null>(null)

  const stagesOpen = wide ? showStages : mobilePanel === 'stages'
  const guidanceOpen = wide ? showGuidance : mobilePanel === 'guidance'

  function closeMobilePanel(event: React.MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest('a')) setMobilePanel(null)
  }

  return (
    <div className="lesson-workspace">
      {wide && (
        <aside
          hidden={!showStages}
          id="lesson-stages"
          aria-label="Etapas de la lección"
          className="lesson-panel lesson-stages"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-mono text-label uppercase tracking-widest text-muted-foreground">
              El recorrido
            </h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ocultar etapas"
              title="Ocultar etapas"
              onClick={() => setShowStages(false)}
            >
              <HugeiconsIcon icon={PanelLeftCloseIcon} strokeWidth={2} aria-hidden="true" />
            </Button>
          </div>
          {stages}
        </aside>
      )}
      <div className="lesson-center">
        <header className="flex shrink-0 items-start gap-3 border-b border-border px-3 py-3 sm:px-4">
          <Button
            variant="ghost"
            size="icon"
            aria-label={stagesOpen ? 'Ocultar etapas' : 'Mostrar etapas'}
            title={stagesOpen ? 'Ocultar etapas' : 'Mostrar etapas'}
            aria-expanded={stagesOpen}
            aria-controls="lesson-stages"
            onClick={() => (wide ? setShowStages(!showStages) : setMobilePanel('stages'))}
          >
            <HugeiconsIcon
              icon={stagesOpen ? PanelLeftCloseIcon : PanelLeftOpenIcon}
              strokeWidth={2}
              aria-hidden="true"
            />
          </Button>
          {heading}
          <Button
            variant="ghost"
            aria-label="Guía e instrucciones completas"
            title="Guía e instrucciones completas"
            aria-expanded={guidanceOpen}
            aria-controls="lesson-guidance"
            onClick={() => (wide ? setShowGuidance(!showGuidance) : setMobilePanel('guidance'))}
          >
            <HugeiconsIcon
              icon={guidanceOpen ? PanelRightCloseIcon : PanelRightOpenIcon}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Guía</span>
          </Button>
        </header>
        {children}
      </div>
      {wide && (
        <aside
          hidden={!showGuidance}
          id="lesson-guidance"
          aria-label="Guía de práctica"
          className="lesson-panel lesson-guidance"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-mono text-label uppercase tracking-widest text-primary">
              Guía de práctica
            </h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ocultar guía"
              title="Ocultar guía"
              onClick={() => setShowGuidance(false)}
            >
              <HugeiconsIcon icon={PanelRightCloseIcon} strokeWidth={2} aria-hidden="true" />
            </Button>
          </div>
          <div className="space-y-6">{guidance}</div>
        </aside>
      )}
      {!wide &&
        (['stages', 'guidance'] as const).map((panel) => (
          <Sheet
            key={panel}
            open={mobilePanel === panel}
            onOpenChange={(open) => {
              if (!open) setMobilePanel(null)
            }}
          >
            <SheetContent
              keepMounted
              side={panel === 'stages' ? 'left' : 'right'}
              className="overflow-y-auto"
              onClick={closeMobilePanel}
            >
              <SheetHeader>
                <SheetTitle>{panel === 'stages' ? 'El recorrido' : 'Guía de práctica'}</SheetTitle>
                <SheetDescription>
                  Panel de la lección. El área del piano permanece detrás.
                </SheetDescription>
              </SheetHeader>
              <div id={`lesson-${panel}`} className="space-y-6 px-5 pb-6">
                {panel === 'stages' ? stages : guidance}
              </div>
            </SheetContent>
          </Sheet>
        ))}
    </div>
  )
}
