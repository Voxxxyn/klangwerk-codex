import { ids, names, levels, groups, families, scale, pitch } from './data.js'
import {
  user,
  save,
  art,
  btn,
  link,
  bar,
  select,
  range,
  page,
  mark,
  say,
  refresh,
  after,
  all,
  $,
  toast,
} from './core.js'
import { attach, board, keyboard, staff } from './play.js'
import * as audio from './audio.js'
import { icon } from './icons.js'
// Tonbuchstaben in der eingestrichenen Oktave, Bindestrich verlängert um einen Puls
export const songs = [
  ['Alle meine Entchen', 'CDEF G-G- AAAA G--- AAAA G--- FFFF E-E- DDDD C---'],
  [
    'Bruder Jakob',
    'CDEC CDEC EFG- EFG- GAGF E-C- GAGF E-C- C-g- C--- C-g- C---',
  ],
  ['Hänschen klein', 'GE E- FD D- CD EF GG G- GE E- FD D- CE GG C---'],
  [
    'Morgen kommt der Weihnachtsmann',
    'CCGG AAG- FFEE DDC- GGFF EED- GGFF EED- CCGG AAG- FFEE DDC-',
  ],
  [
    'Summ, summ, summ',
    'G-E-D--- EFD E C--- EFG E D E F D E F G E D E F D G-E-D--- EFD E C---',
  ],
  [
    'Ode an die Freude',
    'EEFG GFED CCDE E-DD- EEFG GFED CCDE D-CC- DDEC DEFE C DEF EDC D g- EEFG GFED CCDE D-CC-',
  ],
  ['Für Elise · Anfang', 'eYeY eHDc A--- CEAH ---E XHc---'],
  ['Greensleeves · Anfang', 'A c--d e--f e--d H--G A--H c--A A--X A--H X--E'],
  [
    'Jingle Bells · Refrain',
    'EEE- EEE- EGC D E--- FFFF FEEE EDDE D-G- EEE- EEE- EGC D E--- FFFF FEEE GGF D C---',
  ],
]
const tones = {
  C: 60,
  D: 62,
  E: 64,
  F: 65,
  G: 67,
  A: 69,
  H: 71,
  c: 72,
  d: 74,
  e: 76,
  f: 77,
  g: 55,
  X: 68,
  Y: 75,
}
export function melody(i) {
  const list = []
  for (const k of songs[i][1].replaceAll(' ', '')) {
    if (k === '-') list.at(-1).beats++
    else list.push({ n: tones[k], beats: 1 })
  }
  return list
}
let lastSong = -1,
  speed = 96,
  mode = 0,
  shift = 0,
  chunk = 0
export function song(i) {
  if (lastSong !== i) {
    chunk = 0
    lastSong = i
  }
  const parts = melody(i)
  if (chunk > Math.ceil(parts.length / 8)) chunk = 0
  const phrase = chunk ? parts.slice((chunk - 1) * 8, chunk * 8) : parts
  const seq = phrase.map((x) => x.n + shift)
  const base = Math.min(...seq) < 60 ? 48 : 60
  let pos = 0
  function hint() {
    const start = Math.floor(pos / 8) * 8
    $('#score').innerHTML = staff(
      seq.slice(start, start + 8),
      mode === 2 ? -1 : pos - start,
      phrase.slice(start, start + 8).map((x) => x.beats),
    )
    $('#songmsg').textContent =
      pos + 1 + ' / ' + seq.length + (mode === 2 ? '' : ' · ' + pitch(seq[pos]))
    all('.note').forEach((el) =>
      el.classList.toggle('target', mode === 0 && +el.dataset.n === seq[pos]),
    )
  }
  queueMicrotask(() => {
    hint()
    attach((n) => {
      if (n !== seq[pos]) {
        $('#songmsg').textContent =
          'Noch einmal! ' + (mode < 2 ? pitch(seq[pos]) : '')
        return
      }
      pos++
      if (pos === seq.length) {
        if (!chunk) mark('songs', i)
        toast(
          chunk
            ? 'Abschnitt geschafft!'
            : 'Geschafft! Das Lied steht in deinem Liederbuch.',
        )
        pos = 0
      }
      hint()
    })
  })
  return page(
    songs[i][0],
    bar(
      btn('▶ Vorhören', () => {
        audio.silence()
        let t = 0
        return audio.play(
          phrase.map(({ beats }, j) => {
            const d = (beats * 30) / speed,
              at = t
            t += d
            return { id: 'piano', n: seq[j], d, t: at }
          }),
        )
      }),
      btn('↶ Neustart', refresh),
      select(
        ['Geführt', 'Lernen', 'Noten lesen'],
        mode,
        (j) => {
          mode = j
          refresh()
        },
        'Lernmodus',
      ),
      select(
        [
          'Ganzes Lied',
          ...Array.from(
            { length: Math.ceil(parts.length / 8) },
            (_, j) => 'Abschnitt ' + (j + 1),
          ),
        ],
        chunk,
        (j) => {
          chunk = j
          refresh()
        },
        'Abschnitt',
      ),
      select(
        ['Original', '+1 Halbton', '+2 Halbtöne'],
        shift,
        (j) => {
          shift = j
          refresh()
        },
        'Tonart',
      ),
      range('Tempo', speed, 50, 160, (v) => (speed = v)),
    ) +
      '<div id="score"></div><strong id="songmsg"></strong><div data-board="0" class="board colors">' +
      keyboard(base, Math.max(...seq) > base + 12 ? 25 : 13) +
      '</div>' +
      link('songs', 'Alle Lieder'),
  )
}
export const games = [
  'Welches Instrument hörst du?',
  'Welcher Ton ist höher?',
  'Zu welcher Familie gehört es?',
  'Spiele die Melodie nach',
  'Klopfe den Rhythmus nach',
  'Welche Taste passt zur Note?',
  'Was ist schneller?',
  'Welcher Ton dauert länger?',
  'Wie viele Töne klingen zusammen?',
  'Dur oder Moll?',
  'Ergänze die Tonleiter',
  'Erfinde einen Rhythmus',
]
const lessons = [
  [
    'Klänge',
    'Schließe die Augen. Jedes Instrument hat eine eigene Klangfarbe.',
    0,
  ],
  [
    'Familien',
    'Tasten, Saiten, Luft oder ein Schlag – wie spielst du dein Instrument?',
    2,
  ],
  ['Tonhöhe', 'Schnelle Schwingungen ergeben hohe Töne. Hör genau hin.', 1],
  [
    'Puls',
    'Der Puls ist der gleichmäßige Herzschlag der Musik. Das Tempo sagt, wie schnell er schlägt.',
    6,
  ],
  [
    'Erste Melodie',
    'Eine Melodie ist eine Folge von Tönen. Höre sie zuerst ganz an.',
    3,
  ],
  [
    'Notennamen',
    'Die weißen Tasten heißen C, D, E, F, G, A, H. Dann kommt wieder C.',
    10,
  ],
  [
    'Notenlesen',
    'Der Violinschlüssel markiert das G auf der zweiten Linie von unten. Das mittlere C liegt auf einer Hilfslinie unter dem System.',
    5,
  ],
  [
    'Tonleiter',
    'Von C bis zum nächsten C ist es eine Oktave. Der Abstand zweier Töne heißt Intervall.',
    7,
  ],
  [
    'Akkorde',
    'Grundton, Terz und Quinte bilden einen Dreiklang. Bei Moll ist die Terz kleiner als bei Dur.',
    9,
  ],
  [
    'Komposition',
    'Setze eigene Schläge in einen Takt. Ein leeres Feld bedeutet Pause.',
    11,
  ],
]
const random = (n) => Math.floor(Math.random() * n)
export function lesson(i) {
  const [title, text, g] = lessons[i]
  if (user.voice) after(() => say(text), 200)
  return page(
    title,
    '<p>' +
      text +
      '</p>' +
      bar(
        btn(icon('sound') + ' Vorlesen', () => say(text)),
        link('quiz/' + g, 'Üben', 'btn primary'),
        link(
          i === 9 ? 'studio' : 'lesson/' + (i + 1),
          i === 9 ? 'Ins Studio' : 'Weiter',
        ),
      ),
  )
}
export const level = () =>
  select(
    levels,
    user.l,
    (i) => {
      user.l = i
      save()
      refresh()
    },
    'Lernstufe',
  )
export function school() {
  return page(
    'Musikschule',
    bar(
      level(),
      link('songs', art(12) + ' Lieder'),
      link('theory', '♫ Musiktheorie'),
    ) +
      '<h2>Deine Musikstunden</h2><div class="tiles">' +
      lessons
        .map(([title, , g], i) =>
          link(
            'lesson/' + i,
            (user.done.includes(g) ? '★ ' : i + 1 + ' · ') + title,
          ),
        )
        .join('') +
      '</div><h2>Lernspiele</h2><div class="tiles">' +
      games.map((g, i) => link('quiz/' + i, g)).join('') +
      '</div>',
  )
}
export function quiz(game) {
  const l = user.l
  let expected = random(2),
    answers = ['Erster', 'Zweiter'],
    events = [],
    extra = '',
    pattern = [],
    tap = [],
    won = false
  const add = (n, t = 0, d = 0.6, id = 'piano') => events.push({ n, t, d, id })
  const win = () => {
    if (won) return
    won = true
    mark('done', game)
    $('#feedback').innerHTML =
      '★ Geschafft! ' +
      btn('Noch einmal', refresh, 'primary') +
      link('school', 'Zur Schule')
    audio.hit('harp', 72)
  }
  const check = (n) => {
    if (won) return
    if (n === expected) win()
    else $('#feedback').textContent = 'Versuch es noch einmal.'
  }
  if (game === 0 || game === 2) {
    let options = [...ids.keys()]
      .sort(() => Math.random() - 0.5)
      .slice(0, 2 + l)
    expected = random(options.length)
    const j = options[expected]
    add(j === 2 ? 38 : j === 7 ? 36 : 64, 0, 1.4, ids[j])
    answers = options.map((i) => art(i) + names[i])
    if (game === 2) {
      extra = art(j) + names[j]
      answers = families.slice(0, 4)
      expected = groups.findIndex((g) => g.includes(j))
    }
  } else if (game === 1 || game === 7) {
    for (let j = 0; j < 2; j++)
      add(
        60 + (game === 1 && j === expected ? [12, 5, 2][l] : 0),
        j * 1.35,
        game === 7 ? (j === expected ? 1.2 : 0.26 + l * 0.2) : 0.7,
      )
  } else if (game === 3 || game === 5 || game === 10) {
    answers = []
    pattern = Array.from({ length: 3 + l }, () => 60 + scale[random(3 + l * 2)])
    if (game === 5) {
      pattern = [60 + scale[random(4 + l * 2)]]
      extra = staff(pattern)
    }
    if (game === 10) {
      const start = random(2 + l)
      pattern = [60 + scale[start + 3]]
      extra = staff(scale.slice(start, start + 3).map((n) => n + 60))
      scale.slice(start, start + 3).forEach((n, j) => add(60 + n, j * 0.6))
    } else pattern.forEach((n, j) => add(n, j * 0.64))
    extra += board(0)
    queueMicrotask(() =>
      attach((n) => {
        if (won) return
        if (n === pattern[tap.length]) tap.push(n)
        else {
          tap = []
          $('#feedback').textContent = 'Noch einmal von vorn.'
          return
        }
        if (tap.length === pattern.length) win()
        else $('#feedback').textContent = '★ '.repeat(tap.length)
      }),
    )
  } else if (game === 4 || game === 11) {
    answers = []
    const total = 4 + l * 2
    pattern = Array.from(
      { length: total },
      (_, j) => j === 0 || Math.random() > 0.48,
    )
    pattern.forEach((x, j) => {
      if (x) add(38, j * 0.4, 0.3, 'drums')
    })
    tap = pattern.map(() => false)
    extra =
      '<p>Ein Feld pro Puls. Tippe die Schläge an, lass Pausen frei.</p>' +
      bar(
        ...tap.map((_, j) =>
          btn(j + 1, (b) => {
            tap[j] = !tap[j]
            b.classList.toggle('on')
            if (tap[j]) audio.hit('drums', 38)
          }),
        ),
      ) +
      bar(
        btn('Mein Rhythmus', () =>
          audio.play(
            tap.flatMap((x, j) =>
              x ? [{ id: 'drums', n: 38, t: j * 0.4, d: 0.3 }] : [],
            ),
          ),
        ),
        btn('Prüfen', () => {
          if (game === 11 ? tap.some(Boolean) : pattern.join() === tap.join())
            win()
          else $('#feedback').textContent = 'Hör noch einmal hin.'
        }),
      )
  } else if (game === 6) {
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 4; k++)
        add(
          42,
          j * 3 + k * (expected === j ? 0.28 + 0.08 * l : 0.61),
          0.18,
          'drums',
        )
  } else {
    answers =
      game === 8 ? ['Ein Ton', 'Zwei Töne', 'Drei Töne'] : ['Dur', 'Moll']
    if (game === 8) expected = random(3)
    const base = 60 + random(1 + l * 3)
    ;[0, game === 9 && expected ? 3 : 4, 7]
      .slice(0, game === 8 ? expected + 1 : 3)
      .forEach((n) => add(base + n, 0, 1.5))
  }
  if (user.voice) after(() => say(games[game]), 150)
  return page(
    games[game],
    bar(
      level(),
      btn(
        icon('sound') + ' Anhören',
        () => {
          audio.silence()
          return audio.play(events)
        },
        'primary',
      ),
      btn('Neue Aufgabe', refresh),
    ) +
      '<div class="task">' +
      extra +
      '</div>' +
      bar(...answers.map((a, j) => btn(a, () => check(j)))) +
      '<div id="feedback" aria-live="polite"></div>' +
      link('school', 'Musikschule'),
  )
}
export function theory() {
  const chord = (minor) =>
    audio.play(
      [60, minor ? 63 : 64, 67].map((n) => ({ id: 'piano', n, t: 0, d: 2 })),
    )
  const durations = ['Ganze', 'Halbe', 'Viertel', 'Achtel']
  const intervals = [
    'Prime',
    'kleine Sekunde',
    'große Sekunde',
    'kleine Terz',
    'große Terz',
    'Quarte',
    'Tritonus',
    'Quinte',
    'kleine Sexte',
    'große Sexte',
    'kleine Septime',
    'große Septime',
    'Oktave',
  ]
  const harmonies = new Set([60, 64, 67])
  const listen = () =>
    audio.play([...harmonies].map((n) => ({ id: 'piano', n, t: 0, d: 1.6 })))
  return page(
    'Musiktheorie',
    '<h2>Vom Ton zur Tonleiter</h2><p>Eine Oktave reicht von einem C bis zum nächsten C. Vergleiche die Tonabstände.</p>' +
      bar(
        btn('C-Dur hören', () =>
          audio.play(
            scale.map((n, j) => ({
              id: 'piano',
              n: n + 60,
              t: j * 0.36,
              d: 0.4,
            })),
          ),
        ),
        select(
          intervals,
          0,
          (j) =>
            audio.play(
              [60, 60 + j].map((n, k) => ({
                id: 'piano',
                n,
                t: k * 0.6,
                d: 0.6,
              })),
            ),
          'Intervall',
        ),
      ) +
      '<h2>Akkorde bauen</h2>' +
      bar(
        ...scale.map((x) =>
          btn(
            pitch(60 + x),
            (el) => {
              el.classList.toggle('on')
              if (harmonies.has(x + 60)) harmonies.delete(x + 60)
              else harmonies.add(x + 60)
              audio.hit('piano', x + 60)
            },
            harmonies.has(x + 60) ? 'on' : '',
          ),
        ),
        btn('Anhören', listen, 'primary'),
      ) +
      '<h2>Dur und Moll</h2><p>Vergleiche den mittleren Ton. Aus E wird Es.</p>' +
      bar(
        btn('C · E · G', () => chord(false)),
        btn('C · Es · G', () => chord(true)),
      ) +
      '<h2>Notenwerte und Pausen</h2><p>Vier Viertel ergeben im 4/4-Takt einen Takt. Eine Pause dauert genauso lang wie der zugehörige Notenwert.</p>' +
      bar(
        ...durations.map((x, j) =>
          btn(x + ' · ' + 4 / 2 ** j + ' Zählzeiten', () =>
            audio.hit('flute', 67, 2 / 2 ** j),
          ),
        ),
      ) +
      '<h2>Puls und Dynamik</h2><p>Höre die Betonung auf dem ersten Schlag. Spiele danach selbst laut oder leise.</p>' +
      bar(
        ...[3, 4].map((k) =>
          btn(k + '/4', () =>
            audio.play(
              Array.from({ length: 2 * k }, (_, j) => ({
                id: 'drums',
                n: 38,
                t: j * 0.45,
                d: 0.3,
                v: j % k ? 0.42 : 1,
              })),
            ),
          ),
        ),
        link('play/0', 'Zum Klavier'),
      ),
  )
}
