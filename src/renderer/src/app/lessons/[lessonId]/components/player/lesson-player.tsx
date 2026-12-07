import type { ReactNode } from 'react'
import type { Progression, Stage } from '../../types'
import { LessonExample } from '../lesson-example'
import { PianoVisuals } from './piano-visuals'
import { PlaybackControls } from './playback-controls'
import { useLessonPlayback } from './use-lesson-playback'

export function LessonPlayer({
  stage,
  progression,
  stageHref,
  navigation
}: {
  stage: Stage
  progression: Progression
  stageHref: string
  navigation: ReactNode
}) {
  const player = useLessonPlayback(progression)

  return (
    <div className="lesson-player">
      <div className="lesson-music">
        <LessonExample
          stage={stage}
          progression={progression}
          stageHref={stageHref}
          currentBeat={player.sounding ? player.beat : undefined}
        />
        <PianoVisuals progression={progression} beat={player.beat} sounding={player.sounding} />
      </div>
      <PlaybackControls player={player} progression={progression} navigation={navigation} />
    </div>
  )
}
