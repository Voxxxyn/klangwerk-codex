import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { samples } from '../src/samples.js'
import { note, ids, groups, drums } from '../src/data.js'
globalThis.document = new EventTarget()
const { project, arrange } = await import('../src/studio.js')
const { projectCheck } = await import('../src/core.js')
const { melody, songs } = await import('../src/school.js')
test('Zuweisung und Dateien', () => {
  assert.equal(ids.length, 12)
  assert.deepEqual(
    groups.flat(),
    ids.map((_, j) => j),
  )
  assert.deepEqual(samples.drums[0], drums)
  for (const id of ids.filter((x) => x !== 'synth').concat('pluck')) {
    const [keys, d] = samples[id]
    const bytes = readFileSync('audio/' + id + '.mp3').length
    assert.ok(Math.abs(bytes - keys.length * d * 2 * 14000) < 6000)
  }
})
test('Notennamen und Liedumfang', () => {
  assert.equal(note(70), 'B')
  assert.equal(note(71), 'H')
  for (let j = 0; j < songs.length; j++) {
    const tones = melody(j).map((x) => x.n)
    assert.ok(tones.every(Number.isInteger))
    const base = Math.min(...tones) < 60 ? 48 : 60
    assert.ok(Math.max(...tones) + 2 <= base + 24)
  }
})
test('Timing, Teilfolge, Stumm und Solo', () => {
  const p = projectCheck(project())
  p.bpm = 120
  p.order = [0, 1, 0]
  p.tracks[0].solo = true
  assert.equal(arrange(p).seconds, 6)
  assert.deepEqual(
    arrange(p).events.map((x) => x.t),
    [0, 0.75, 1.5, 4, 4.75, 5.5],
  )
  p.tracks[0].mute = true
  assert.equal(arrange(p).events.length, 0)
})
test('Fehlerhafte Daten', () => {
  for (const bad of [
    { steps: 0 },
    { bpm: -1 },
    { order: [] },
    { order: [4] },
    { tracks: [{}] },
  ])
    assert.throws(() => projectCheck({ ...project(), ...bad }))
  const p = project()
  p.tracks[0].events[0].d = Infinity
  assert.throws(() => projectCheck(p))
})
test('Datenmigration und Ablehnung fremder Versionen', async () => {
  const { migrate } = await import('../src/core.js')
  const old = migrate({ version: 0, users: [{ name: 'Luna' }] })
  assert.equal(old.users[0].name, 'Luna')
  assert.deepEqual(old.users[0].projects, [])
  assert.throws(() => migrate({ version: 2, users: [] }))
})
