import assert from 'node:assert/strict'
import test, { after } from 'node:test'
import { resolve } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'
import { getLesson } from '../src/main/curriculum.ts'

const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite/lesson-workspace-tests',
  server: { middlewareMode: true, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: { alias: { '@': resolve('src/renderer/src') } }
})
after(() => server.close())

const root = '/src/renderer/src/'
const lessonRoot = `${root}app/lessons/[lessonId]/`
const lesson = getLesson('lesson-rhythm-004')
const progression = lesson.stages[0].progressions[0]

function render(component, props, path = '/') {
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [path] }, createElement(component, props))
  )
}

test('lesson routes hide the application header without removing it from the library', async () => {
  const { AppHeader } = await server.ssrLoadModule(`${root}global/components/app-header.tsx`)
  assert.equal(render(AppHeader, {}, `/lessons/${lesson.id}?stage=example`), '')
  assert.match(render(AppHeader, {}), /Piano practice studio/)
})

test('lesson workspace keeps instruction context, chords and one read-only progress indicator', async () => {
  const { default: LessonPage } = await server.ssrLoadModule(`${lessonRoot}page.tsx`)
  const html = render(LessonPage, { lesson, query: {} }, `/lessons/${lesson.id}`)

  assert.match(html, /class="lesson-page"/)
  assert.match(html, /class="lesson-workspace"/)
  assert.match(html, /id="stage-heading"/)
  assert.match(html, /aria-label="Secuencia armónica"/)
  assert.equal((html.match(/<progress\b/g) ?? []).length, 1)
  assert.equal((html.match(/<footer\b/g) ?? []).length, 1)
  assert.match(html, /aria-label="Navegar etapas"/)
  assert.match(html, /aria-label="Tempo en negras por minuto"/)
})

test('piano roll and keyboard have independent heights but share horizontal geometry', async () => {
  const { PianoVisuals } = await server.ssrLoadModule(
    `${lessonRoot}components/player/piano-visuals.tsx`
  )
  const html = render(PianoVisuals, { progression, beat: 0, sounding: false })

  assert.equal((html.match(/<svg\b/g) ?? []).length, 2)
  assert.match(html, /class="lesson-roll-frame"/)
  assert.match(html, /class="lesson-piano-surface" style="min-width:1248px"/)
  assert.match(html, /viewBox="0 0 1248 240" class="lesson-roll" preserveAspectRatio="none"/)
  assert.match(html, /viewBox="0 0 1248 100" class="lesson-keyboard" preserveAspectRatio="none"/)
  assert.match(html, /tabindex="0"/)
})

test('chord cards expose timing details and highlight the current chord', async () => {
  const { LessonExample } = await server.ssrLoadModule(`${lessonRoot}components/lesson-example.tsx`)
  const chord = progression.chords[0]
  const html = render(LessonExample, {
    stage: lesson.stages[0],
    progression,
    stageHref: `/lessons/${lesson.id}`,
    currentBeat: chord.startBeat
  })

  assert.equal((html.match(/data-slot="card"/g) ?? []).length, progression.chords.length)
  assert.match(html, /<dt[^>]*>Inicio<\/dt>/)
  assert.match(html, /<dt[^>]*>Duración<\/dt>/)
  assert.ok(html.includes(`Beat ${chord.startBeat}`))
  assert.ok(html.includes(`${chord.durationBeats} negras`))
  assert.match(html, /aria-current="true"[^>]*class="w-44 shrink-0"/)
  assert.match(html, /ring-2 ring-primary/)
})

test('compact transport preserves loading, playing, paused and toggle states', async () => {
  const { PlaybackControls } = await server.ssrLoadModule(
    `${lessonRoot}components/player/playback-controls.tsx`
  )
  const player = {
    beat: 0,
    status: 'stopped',
    tempo: 100,
    loop: false,
    metronome: false,
    clickVolume: 0.25,
    error: ''
  }

  for (const [status, label] of [
    ['loading', 'Cargando piano…'],
    ['playing', 'Pausar'],
    ['paused', 'Continuar']
  ]) {
    const html = render(PlaybackControls, {
      player: { ...player, status, loop: true },
      progression: { ...progression, loopable: true },
      navigation: null
    })
    assert.ok(html.includes(`aria-label="${label}"`))
    assert.match(html, /aria-label="Repetir ejemplo"[^>]*aria-pressed="true"/)
    assert.match(html, /<progress\b/)

    if (status === 'loading') {
      assert.match(html, /aria-label="Cargando piano…"[^>]*disabled/)
    }
  }
})
