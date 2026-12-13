import { samples } from './samples.js'
export let ctx,
  volume = 0.72
let output,
  epoch = 0
const buffers = new Map(),
  active = new Set(),
  pending = new Map()
export const clock = () => ctx?.currentTime || 0
export function enable() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' })
    output = bus(ctx, volume)
  }
  if (ctx.state !== 'running') ctx.resume()
}
function bus(c, v) {
  const mix = c.createGain(),
    limiter = c.createDynamicsCompressor()
  mix.gain.value = v
  limiter.threshold.value = -10
  limiter.ratio.value = 12
  mix.connect(limiter).connect(c.destination)
  return mix
}
export function level(v) {
  volume = v
  if (output) output.gain.setTargetAtTime(v, clock(), 0.02)
}
export function load(id) {
  if (!id || id === 'synth' || buffers.has(id)) return Promise.resolve()
  if (pending.has(id)) return pending.get(id)
  enable()
  let task = fetch('./audio/' + id + '.mp3')
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .then((b) => {
      buffers.set(id, b)
    })
    .finally(() => pending.delete(id))
  pending.set(id, task)
  return task
}
export const prepare = (events) =>
  Promise.all([...new Set(events.map((e) => e.id))].map(load))
export function silence() {
  epoch++
  for (const stop of active) stop()
  active.clear()
}
function voice(
  c,
  dest,
  {
    id,
    n,
    v = 0.8,
    d = 1,
    tone = { wave: '', filter: 0, attack: 0, release: 0, echo: 0, vibrato: 0 },
  },
  when,
) {
  let src,
    channel = c.createGain(),
    node = channel,
    offset = 0
  channel.connect(dest)
  let release = 0.15
  if (id === 'synth') {
    src = c.createOscillator()
    src.type = tone.wave || 'triangle'
    src.frequency.value = 440 * 2 ** ((n - 69) / 12)
    node = c.createBiquadFilter()
    node.frequency.value = tone.filter || 2000
    node.connect(channel)
    release = tone.release || 0.26
    if (tone.vibrato) {
      const lfo = c.createOscillator(),
        depth = c.createGain()
      lfo.frequency.value = 5
      depth.gain.value = tone.vibrato
      lfo.connect(depth).connect(src.detune)
      lfo.start(when)
      lfo.stop(when + d)
    }
    if (tone.echo) {
      const delay = c.createDelay(),
        amount = c.createGain()
      delay.delayTime.value = 0.245
      amount.gain.value = tone.echo
      channel.connect(delay).connect(amount).connect(dest)
    }
  } else {
    src = c.createBufferSource()
    src.buffer = buffers.get(id)
    const [keys, seconds] = samples[id]
    const key = keys.reduce((a, b) =>
      Math.abs(a - n) <= Math.abs(b - n) ? a : b,
    )
    const speed = 2 ** ((n - key) / 12)
    src.playbackRate.value = speed
    offset = (keys.indexOf(key) + (v >= 0.6 ? keys.length : 0)) * seconds
    d = Math.min(d, seconds / speed - 0.04)
  }
  const amp = channel.gain
  src.connect(node)
  amp.setValueAtTime(0, when)
  amp.linearRampToValueAtTime(
    v * (id === 'synth' ? 0.27 : 0.64),
    when + Math.min(d / 3, tone.attack || 0.005),
  )
  const end = when + d
  amp.setTargetAtTime(0, end - Math.min(d * 0.24, release), release / 5)
  if (id === 'synth') src.start(when)
  else src.start(when, offset)
  src.stop(end)
  const stop = (cancel = true) => {
    const now = cancel ? c.currentTime : Math.max(c.currentTime, when + 0.08)
    const fade = cancel ? 0.08 : id === 'synth' ? release : 0.19
    amp.cancelScheduledValues(now)
    amp.setTargetAtTime(0, now, fade / 5)
    try {
      src.stop(Math.min(end, now + fade))
    } catch {
      /* Already ended. */
    }
  }
  if (c === ctx) {
    if (active.size >= 64) {
      const first = active.values().next().value
      first()
      active.delete(first)
    }
    active.add(stop)
    src.onended = () => {
      active.delete(stop)
      if (tone.echo) setTimeout(() => channel.disconnect(), 300)
      else channel.disconnect()
    }
  }
  return stop
}
export function hit(id, n, d = 2, v = 0.8, at = 0, tone) {
  enable()
  const token = epoch
  let stopped = false,
    stop,
    short = false
  const start = () => {
    if (token !== epoch || stopped) return
    stop = voice(
      ctx,
      output,
      { id, n, d: short ? 0.28 : d, v, tone },
      Math.max(clock(), at),
    )
  }
  if (buffers.has(id) || id === 'synth') start()
  else
    load(id)
      .then(start)
      .catch(() => window.dispatchEvent(new Event('sounderror')))
  return (cancel = false) => {
    if (!stop) {
      stopped = cancel
      short = true
      return
    }
    stop(cancel)
  }
}
export async function play(events, delay = 0.04) {
  enable()
  const token = epoch
  await prepare(events)
  if (token !== epoch) return
  const zero = clock() + delay
  for (const e of events) voice(ctx, output, e, zero + e.t)
  return zero
}
export async function wav(events, seconds) {
  enable()
  await prepare(events)
  const hz = 44100,
    c = new OfflineAudioContext(1, Math.ceil(hz * seconds), hz),
    mix = bus(c, 0.8)
  for (const e of events) voice(c, mix, e, e.t)
  const data = (await c.startRendering()).getChannelData(0)
  const buf = new ArrayBuffer(44 + data.length * 2),
    view = new DataView(buf)
  function str(i, x) {
    ;[...x].forEach((a, j) => view.setUint8(i + j, a.charCodeAt(0)))
  }
  str(0, 'RIFF')
  str(8, 'WAVEfmt ')
  str(36, 'data')
  for (const [i, x] of [
    [4, buf.byteLength - 8],
    [16, 16],
    [24, hz],
    [28, hz * 2],
    [40, data.length * 2],
  ])
    view.setUint32(i, x, true)
  for (const [i, x] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    view.setUint16(i, x, true)
  data.forEach((v, i) =>
    view.setInt16(44 + i * 2, 32767 * Math.max(-1, Math.min(1, v)), true),
  )
  return new Blob([buf], { type: 'audio/wav' })
}
