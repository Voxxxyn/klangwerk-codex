import {
  ids,
  names,
  facts,
  groups,
  families,
  scale,
  note,
  pitch,
  drums,
  pads,
} from './data.js'
import {
  user,
  save,
  art,
  btn,
  bar,
  select,
  range,
  modal,
  page,
  toggle,
  mark,
  say,
  refresh,
  dispose,
  all,
  $,
  every,
  toast,
} from './core.js'
import { icon } from './icons.js'
import * as audio from './audio.js'
const strings = {
  4: [40, 45, 50, 55, 59, 64],
  5: [55, 62, 69, 76],
  7: [28, 33, 38, 43],
  8: [67, 60, 64, 69],
}
const chords = {
  4: [
    [0, 0, 0, 0, 0, 0],
    [-1, 3, 2, 0, 1, 0],
    [3, 2, 0, 0, 0, 3],
    [-1, 0, 2, 2, 1, 0],
    [0, 2, 2, 0, 0, 0],
  ],
  8: [
    [0, 0, 0, 0],
    [0, 0, 0, 3],
    [0, 2, 3, 2],
    [2, 0, 0, 0],
    [0, 4, 3, 2],
  ],
}
export const tone = {
  echo: 0,
  vibrato: 0,
  wave: 'triangle',
  filter: 2400,
  attack: 0.01,
  release: 0.24,
}
const state = ids.map(() => ({
  oct: 0,
  chord: 0,
  fret: 0,
  frets: false,
  sustain: false,
  soft: false,
  mode: 0,
  holes: 0,
}))
export function key(n, label, cls = '', attrs = '') {
  return `<button class="note ${cls}" data-n="${n}" aria-label="${label || pitch(n)}" style="--h:${(n * 30) % 360}" ${attrs}><span>${user.names ? label : ''}</span></button>`
}
export function keyboard(base = 60, count = 13) {
  let white = 0
  const keys = Array.from({ length: count }, (_, i) => {
    let n = i + base,
      b = [1, 3, 6, 8, 10].includes(n % 12)
    const k = key(n, note(n), b ? 'black' : 'white').replace(
      'style="',
      'style="--left:' + white + ';',
    )
    if (!b) white++
    return k
  })
  return `<div class="keyboard" style="--count:${white}">${keys.join('')}</div>`
}
function surface(i, compact) {
  let s = state[i],
    base = 60 + s.oct * 12
  if (i < 2) return keyboard(base)
  if (i === 2)
    return (
      '<div class="kit">' +
      drums.map((n, j) => key(n, pads[j], 'drum drum' + j)).join('') +
      '</div>'
    )
  if (i === 3 || i === 6)
    return (
      '<div class="bars ' +
      (i === 6 ? 'harp' : '') +
      '">' +
      scale
        .map((v, j) =>
          key(base + v, note(base + v), 'barKey').replace(
            'style="',
            'style="--j:' + j + ';',
          ),
        )
        .join('') +
      '</div>'
    )
  if (strings[i] && s.frets && !compact)
    return (
      '<div class="frets">' +
      strings[i]
        .map(
          (n) =>
            '<div>' +
            Array.from({ length: 8 }, (_, j) =>
              key(n + j, note(n + j), 'fret'),
            ).join('') +
            '</div>',
        )
        .join('') +
      '</div>'
    )
  if (strings[i])
    return (
      '<div class="strings">' +
      strings[i]
        .map((n, j) => {
          let fret = chords[i]?.[s.chord][j] ?? 0
          return fret < 0
            ? '<div class="damped">×</div>'
            : key(
                n + fret + s.fret,
                note(n + fret + s.fret) + (s.chord ? ' · ' + fret : ''),
                'string',
              )
        })
        .join('') +
      '</div>'
    )
  if (compact || !s.mode)
    return (
      '<div class="wind">' +
      scale.map((v) => key(base + v, note(base + v), 'hole')).join('') +
      '</div>'
    )
  const trumpet = i === 9
  const update = () => {
    const delta = trumpet
      ? [2, 1, 3].reduce((x, y, j) => x + ((s.holes >> j) & 1 ? y : 0), 0)
      : 12 - scale[s.holes.toString(2).split('1').length - 1]
    return base + (trumpet ? 7 : 12) - delta
  }
  return (
    bar(
      ...Array.from({ length: trumpet ? 3 : 7 }, (_, j) =>
        btn(
          j + 1,
          (el) => {
            s.holes ^= 1 << j
            el.classList.toggle('on')
            const b = $('.blow')
            b.dataset.n = update()
            b.textContent = 'Anblasen · ' + pitch(update())
          },
          'round valve ' + ((s.holes >> j) & 1 ? 'on' : ''),
        ),
      ),
    ) +
    key(update(), 'Anblasen · ' + pitch(update()), 'blow').replace(
      '<span></span>',
      'Anblasen',
    )
  )
}
export function board(i, compact = false) {
  return `<div data-board="${i}" class="board ${user.colors ? 'colors' : ''} ${compact ? 'compact' : ''}">${surface(i, compact)}</div>`
}
const held = new Map()
function off(id, cancel = false) {
  const h = held.get(id)
  if (!h) return
  h.finish?.()
  h.el.classList.remove('lit')
  if (h.stop && (cancel || h.gated)) h.stop(cancel)
  held.delete(id)
}
/** @param {(n:number,i:number,v:number,pointer:number|string)=>void|Function} [callback] */
export function attach(callback = () => {}) {
  for (const el of all('[data-board]')) {
    const i = +el.dataset.board,
      s = state[i]
    let id = i === 5 && s.mode ? 'pluck' : ids[i]
    audio
      .load(id)
      .catch(() => toast('Klangdatei fehlt. Bitte online erneut öffnen.'))
    function press(pointer, b) {
      off(pointer)
      const n = +b.dataset.n
      b.classList.add('lit')
      const gate =
        ([1, 5, 9, 10, 11].includes(i) && id !== 'pluck') ||
        (i === 0 && !s.sustain)
      const d = i === 2 ? 2.36 : i === 1 ? 10 : 4,
        v = s.soft ? 0.48 : 0.86
      const stop = audio.hit(id, n, d, v, 0, id === 'synth' ? tone : undefined)
      held.set(pointer, { stop, el: b, gated: gate })
      mark('seen', i)
      held.get(pointer).finish = callback(n, i, v, pointer)
    }
    el.onpointerdown = (e) => {
      const b = e.target.closest('[data-n]')
      if (!b) return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      press(e.pointerId, b)
    }
    el.onpointermove = (e) => {
      if (!held.has(e.pointerId)) return
      const b = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest('[data-n]')
      if (b && el.contains(b) && held.get(e.pointerId).el !== b)
        press(e.pointerId, b)
    }
    el.onpointerup = (e) => off(e.pointerId)
    el.onlostpointercapture = el.onpointercancel = (e) => off(e.pointerId, true)
    el.onclick = (e) => {
      let b = e.target.closest('[data-n]')
      if (b && e.detail === 0) {
        press('key', b)
        held.delete('key')
        b.classList.remove('lit')
      }
    }
  }
  dispose(() => [...held.keys()].forEach((x) => off(x, true)))
}
export function staff(notes, idx = -1, beats = []) {
  const width = notes.length * 39 + 72
  return (
    `<svg class="staff" viewBox="0 0 ${width} 126" role="img" aria-label="${notes.map((x) => pitch(x)).join(' ')}">` +
    [40, 50, 60, 70, 80]
      .map((y) => `<path d="M3 ${y}H${width - 5}" stroke="currentColor"/>`)
      .join('') +
    '<path d="M32 73C18 67 25 52 38 57C55 65 38 88 22 75C5 60 42 46 35 25Q25 32 30 55L38 89Q38 102 26 96" stroke="currentColor" stroke-width="3" fill="none"/>' +
    notes
      .map((n, i) => {
        let x = 65 + i * 39,
          y =
            90 -
            (Math.floor((n - 60) / 12) * 7 +
              [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 6, 6][n % 12]) *
              5
        const duration = beats[i] || 2
        const flag =
          duration === 1
            ? '<path stroke-width="2" fill="none" d="M' +
              (x + (y >= 60 ? 6 : -6)) +
              ' ' +
              (y + (y >= 60 ? -29 : 29)) +
              'q12 ' +
              (y >= 60 ? 6 : -6) +
              ' 8 ' +
              (y >= 60 ? 18 : -18) +
              '"/>'
            : ''
        const dot =
          duration === 3
            ? '<circle cx="' + (x + 11) + '" cy="' + (y - 3) + '" r="2"/>'
            : ''
        let lines = ''
        for (let l = 90; l <= y; l += 10)
          lines += '<path d="M' + (x - 11) + ' ' + l + 'h22"/>'
        for (let l = 30; l >= y; l -= 10)
          lines += '<path d="M' + (x - 11) + ' ' + l + 'h22"/>'
        return `<g stroke="${idx === i ? '#fb7e29' : 'currentColor'}" fill="${idx === i ? '#fb7e29' : 'currentColor'}">${lines}${flag}${dot}<ellipse fill="${duration >= 4 ? 'none' : 'inherit'}" stroke-width="2" cx="${x}" cy="${y}" rx="7" ry="4" transform="rotate(-20 ${x} ${y})"/><path stroke-width="2" d="M${x + (y >= 60 ? 6 : -6)} ${y}v${y >= 60 ? -29 : 29}"/><text x="${x - 21}" y="${y + 4}" stroke="none" font-size="16">${note(n) === 'B' ? '♭' : note(n).length > 1 ? '♯' : ''}</text></g>`
      })
      .join('') +
    '</svg>'
  )
}
export function info(i, deep = false) {
  const text = facts[i][+deep],
    group = groups.findIndex((g) => g.includes(i))
  modal(
    names[i],
    art(i) +
      '<h3>' +
      families[group] +
      '</h3><p>' +
      text +
      '</p>' +
      bar(
        btn(icon('sound') + ' Vorlesen', () => say(text)),
        btn('Klang', () => audio.hit(ids[i], i === 2 ? 38 : i === 7 ? 40 : 64)),
        btn(deep ? 'Kurz erklärt' : 'Mehr erfahren', () => info(i, !deep)),
      ),
  )
}
function metro() {
  let running = false,
    next = 0,
    bpm = 96
  every(() => {
    if (running && next < audio.clock() + 0.12) {
      next = Math.max(next, audio.clock())
      audio.hit('drums', 42, 0.15, 0.55, next)
      next += 60 / bpm
    }
  }, 30)
  return (
    btn('Metronom', (el) => {
      running = !running
      next = 0
      el.classList.toggle('on', running)
    }) + range('BPM', 96, 45, 180, (v) => (bpm = v))
  )
}
export function instrument(i) {
  const s = state[i]
  const change = (k, v) => {
    s[k] = v
    refresh()
  }
  const option = (k, label) =>
    btn(label, () => change(k, !s[k]), s[k] ? 'on' : '')
  const pref = (k, label) =>
    btn(
      label,
      () => {
        user[k] = !user[k]
        save()
        refresh()
      },
      user[k] ? 'on' : '',
    )
  const controls = [
    btn(icon('book') + ' Wissen', () => info(i)),
    btn(
      user.fav.includes(i) ? '★' : '☆',
      () => {
        toggle('fav', i)
        refresh()
      },
      'round',
      'Liebling',
    ),
    pref('names', 'Namen'),
    ...(i === 2 ? [] : [pref('colors', 'Farben')]),
    option('soft', 'Leise'),
  ]
  if (i === 0)
    controls.push(
      option('sustain', 'Sustain'),
      btn('Akkorde', () =>
        modal(
          'Akkord markieren',
          bar(
            ...[
              ['C-Dur', 0, 4, 7],
              ['d-Moll', 2, 5, 9],
              ['F-Dur', 0, 5, 9],
              ['G-Dur', 2, 7, 11],
              ['a-Moll', 0, 4, 9],
              ['Aus'],
            ].map(([label, ...notes]) =>
              btn(label, () => {
                const keys = all('.keyboard .note')
                keys.forEach((b, j) =>
                  b.classList.toggle('target', notes.includes(j)),
                )
                notes.forEach((j) =>
                  audio.hit('piano', +keys[Number(j)].dataset.n),
                )
                $('dialog').close()
              }),
            ),
          ),
        ),
      ),
    )
  if (i < 2 || i === 3 || i === 6 || i > 8)
    controls.push(
      select(
        ['Tief', 'Mitte', 'Hoch'],
        s.oct + 1,
        (j) => change('oct', j - 1),
        'Oktave',
      ),
    )
  if (strings[i]) controls.push(option('frets', 'Griffbrett'))
  if (chords[i] && !s.frets)
    controls.push(
      select(
        ['Offen', 'C-Dur', 'G-Dur', 'a-Moll', 'e-Moll'],
        s.chord,
        (j) => change('chord', j),
        'Akkord',
      ),
    )
  if (strings[i] && !s.frets)
    controls.push(
      select(
        Array.from({ length: 13 }, (_, j) => '+' + j + ' Halbtöne'),
        s.fret,
        (j) => change('fret', j),
        'Alle Saiten verkürzen',
      ),
    )
  if (i === 5) controls.push(option('mode', 'Zupfen'))
  if (i > 8) controls.push(option('mode', i === 9 ? 'Ventile' : 'Klappen'))
  if (i === 1)
    controls.push(
      btn('Effekte', () =>
        modal(
          'Synthesizer',
          bar(
            range('Echo', tone.echo, 0, 0.7, (v) => (tone.echo = v), 0.05),
            range('Vibrato', tone.vibrato, 0, 50, (v) => (tone.vibrato = v)),
          ),
        ),
      ),
    )
  const waves = ['sine', 'triangle', 'sawtooth', 'square']
  const synth =
    i === 1
      ? bar(
          select(
            ['Sinus', 'Dreieck', 'Sägezahn', 'Rechteck'],
            waves.indexOf(tone.wave),
            (j) => (tone.wave = waves[j]),
            'Welle',
          ),
          range('Filter', tone.filter, 150, 6000, (x) => (tone.filter = x)),
          range(
            'Anstieg',
            tone.attack,
            0.01,
            0.5,
            (x) => (tone.attack = x),
            0.01,
          ),
          range(
            'Ausklang',
            tone.release,
            0.05,
            1,
            (x) => (tone.release = x),
            0.05,
          ),
        )
      : ''
  return page(
    art(i) + names[i],
    bar(...controls) +
      synth +
      (i > 8 && s.mode
        ? '<p>' +
          (i === 9
            ? 'Wähle die Ventile und halte „Anblasen“.'
            : 'Vereinfachtes Modell – jedes geschlossene Loch senkt den Ton um eine Stufe.') +
          '</p>'
        : '') +
      board(i) +
      bar('<div id="played">♪</div>', metro()),
  )
}
let pair = [0, 2]
export function duet() {
  return page(
    'Duett',
    pair
      .map(
        (i, j) =>
          bar(
            art(i),
            select(
              names,
              i,
              (v) => {
                pair[j] = v
                refresh()
              },
              'Instrument ' + (j + 1),
            ),
          ) + board(i, true),
      )
      .join(''),
  )
}
