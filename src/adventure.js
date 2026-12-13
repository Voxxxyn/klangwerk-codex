import {
  btn,
  bar,
  range,
  art,
  link,
  user,
  mark,
  page,
  after,
  say,
  dispose,
  every,
} from './core.js'
import { ids, names } from './data.js'
import * as audio from './audio.js'
/** @type {Array<[string,...Array<[string,number,number]>]>} */
const scenes = [
  [
    'Der Sternenwald',
    ['Luna landet im Wald. Lass die Vögel mit der Flöte rufen.', 10, 81],
    ['Ein Ast knackt. Spiele auf dem Xylophon.', 3, 60],
    ['Die Sterne funkeln. Lass die Harfe glitzern.', 6, 76],
  ],
  [
    'Das Wolkenkonzert',
    ['Ein Tropfen fällt aufs Raumschiff. Zupfe die Gitarre.', 4, 64],
    ['Jetzt donnert es. Spiele einen tiefen Trommelschlag.', 2, 45],
    ['Die Sonne kommt zurück. Lass die Trompete strahlen.', 9, 67],
  ],
  [
    'Der Mondball',
    ['Der Mond tanzt. Gib ihm einen tiefen Bass.', 7, 36],
    ['Luna dreht sich im Kreis. Spiele die Geige.', 5, 72],
    ['Alle verbeugen sich. Spiele das Klavier.', 0, 64],
  ],
]
export function adventures() {
  return page(
    'Klanggeschichten',
    '<div class="tiles">' +
      scenes
        .map(([x], j) =>
          link(
            'story/' + j + '/0',
            '<span class="cat scene' + j + '"></span>' + x,
            'tile',
          ),
        )
        .join('') +
      '</div>',
  )
}
export function story(i, j) {
  const [title, ...parts] = scenes[i],
    [text, goal] = parts[j]
  if (user.voice) after(() => say(text), 200)
  const play = (k) => {
    const [, id, n] = parts[k]
    audio.play(
      [0, 4, 7].map((x, z) => ({
        id: ids[id],
        n: id === 2 ? 45 : n + x,
        t: z * 0.25,
        d: 0.85,
      })),
    )
    if (id === goal) {
      if (j === 2) mark('done', 60 + i)
      document.querySelector('#next').innerHTML =
        '★ ' +
        link(
          j === 2 ? 'stories' : 'story/' + i + '/' + (j + 1),
          j === 2 ? 'Zurück zu den Geschichten' : 'Weiter',
          'btn primary',
        )
    }
  }
  return page(
    title,
    '<div class="story story' +
      i +
      '"><div class="cat"></div><p>' +
      text +
      '</p></div>' +
      bar(
        btn('Vorlesen', () => say(text)),
        ...parts.map(([, id], k) => btn(art(id) + names[id], () => play(k))),
      ) +
      '<div id="next"></div>',
  )
}
export function orchestra() {
  /** @type {Array<[string,number,number[]]>} */
  const ensemble = [
    ['Melodie', 5, [72, 74, 76, 79, 76, 74, 72, 67]],
    ['Begleitung', 0, [60, 64, 67, 64, 60, 64, 67, 64]],
    ['Bass', 7, [36, 36, 43, 43, 41, 41, 43, 43]],
    ['Rhythmus', 2, [36, 42, 38, 42, 36, 42, 38, 42]],
    ['Bläser', 10, [76, 77, 79, 83, 81, 79, 77, 74]],
  ]
  let playing = false,
    bpm = 100,
    next = 0,
    k = 0
  const mix = ensemble.map(([, i]) => ({ vol: 0.7, on: true, id: ids[i] }))
  every(() => {
    if (!playing || next > audio.clock() + 0.1) return
    next = Math.max(next, audio.clock())
    ensemble.forEach(([, , notes], j) => {
      if (mix[j].on) audio.hit(mix[j].id, notes[k], 54 / bpm, mix[j].vol, next)
    })
    k = (k + 1) % 8
    next += 60 / bpm
  }, 30)
  dispose(() => (playing = false))
  return page(
    'Dein Orchester',
    bar(
      btn(
        '▶ Dirigieren',
        async (b) => {
          if (playing) {
            audio.silence()
            playing = false
            b.textContent = '▶ Dirigieren'
            return
          }
          audio.enable()
          await audio.prepare(mix)
          k = 0
          next = 0
          playing = true
          b.textContent = '■ Stopp'
        },
        'primary',
      ),
      range('Tempo', 100, 55, 175, (v) => (bpm = v)),
    ) +
      ensemble
        .map(([title, i, notes], j) =>
          bar(
            btn(
              art(i) + names[i],
              (b) => {
                mix[j].on = !mix[j].on
                b.classList.toggle('on')
              },
              'on',
            ),
            title,
            range('Pegel', 70, 0, 100, (v) => (mix[j].vol = v / 100)),
            btn('Solo hören', () => {
              audio.silence()
              playing = false
              document.querySelector('.primary').textContent = '▶ Dirigieren'
              return audio.play(
                notes.map((n, k) => ({
                  id: ids[i],
                  n,
                  t: (k * 60) / bpm,
                  d: 54 / bpm,
                })),
              )
            }),
          ),
        )
        .join(''),
  )
}
