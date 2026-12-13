import {
  user,
  save,
  esc,
  btn,
  link,
  art,
  reset,
  avatar,
  say,
  $,
  toast,
  after,
} from './core.js'
import { families, groups, names } from './data.js'
import { icon } from './icons.js'
import { school, quiz, lesson, song, theory } from './school.js'
import { attach, staff, instrument, duet } from './play.js'
import { pass, profiles, settings, library } from './profiles.js'
import { studio } from './studio.js'
import { story, adventures, orchestra } from './adventure.js'
import * as audio from './audio.js'
const system = matchMedia('(prefers-color-scheme:dark)')
let night
const route = () => location.hash.slice(1).split('/')
function header() {
  night = user.theme === 'night' || (user.theme === 'system' && system.matches)
  document.body.classList.toggle('night', night)
  const [path] = route()
  let parent =
    {
      quiz: 'school',
      lesson: 'school',
      theory: 'school',
      song: 'songs',
      songs: 'school',
      story: 'stories',
      play: 'all',
    }[path] || ''
  if (path === 'play' && history.state?.from?.startsWith('family'))
    parent = history.state.from
  $('header').innerHTML =
    '<div>' +
    (path ? link(parent, icon('back') + '<span>Zurück</span>', 'back') : '') +
    link(
      '',
      '<span class="logo"><i></i><i></i><i></i><i></i><i></i></span>Klangwerk',
      'brand',
    ) +
    '</div><div>' +
    btn(
      icon(audio.volume ? 'sound' : 'mute'),
      () => {
        audio.level(audio.volume ? 0 : user.volume || 0.7)
        if (!audio.volume) window.speechSynthesis?.cancel()
        header()
      },
      'round',
      audio.volume ? 'Stummschalten' : 'Ton an',
    ) +
    btn(
      icon(night ? 'sun' : 'moon'),
      () => {
        user.theme = night ? 'day' : 'night'
        save()
        header()
      },
      'round',
      night ? 'Tag' : 'Nacht',
    ) +
    btn(
      '<b>' +
        avatar[user.a] +
        '</b><span>' +
        esc(user.name) +
        '</span><small>⌄</small>',
      profiles,
      'profile',
      'Profil wechseln',
    ) +
    link(
      'settings',
      icon('settings') + '<span class="sr">Elternbereich</span>',
      'round',
    ) +
    '</div>'
}
function home() {
  return (
    '<div class="space"><div class="orbits"></div>' +
    btn(
      '',
      () => {
        audio.play(
          [60, 64, 67, 72].map((n, j) => ({
            n,
            id: 'piano',
            t: j * 0.18,
            d: 1,
          })),
        )
        say(
          'Hallo ' +
            user.name +
            '! Ich bin Luna. Tippe auf einen Planeten. Wo möchtest du heute Musik machen?',
        )
      },
      'pilot',
      'Luna begrüßen',
    ) +
    families
      .map((x, j) =>
        link(
          ['family/0', 'family/1', 'family/2', 'family/3', 'school', 'studio'][
            j
          ],
          '<span class="planet">' +
            art([0, 2, 4, 9, 12, 13][j]) +
            '</span><strong>' +
            x +
            '</strong>',
          'orbit o' + j,
        ),
      )
      .join('') +
    '<nav>' +
    [
      ['all', 'grid', 'Instrumente'],
      ['duet', 'people', 'Duett'],
      ['orchestra', 'music', 'Orchester'],
      ['stories', 'rocket', 'Geschichten'],
      ['pass', 'star', 'Mein Pass'],
    ]
      .map(([p, k, label]) => link(p, icon(k) + label, 'shortcut'))
      .join('') +
    '</nav></div>'
  )
}
function gallery(j) {
  const list = groups[j] || names.map((_, i) => i)
  return (
    '<article><h1>' +
    (families[j] || 'Instrumente') +
    '</h1><div class="tiles instruments">' +
    list
      .map((i) =>
        link(
          'play/' + i,
          art(i) + names[i] + (user.fav.includes(i) ? ' ★' : ''),
          'tile',
        ),
      )
      .join('') +
    '</div></article>'
  )
}
let prev = ''
function render() {
  const stay = prev === location.hash.slice(1)
  const y = stay ? window.scrollY : 0,
    left = stay ? $('.scroll')?.scrollLeft : 0
  reset()
  const [p, i, k] = route(),
    j = Number(i)
  if (prev.startsWith('family') && p === 'play')
    history.replaceState({ from: prev }, '')
  prev = location.hash.slice(1)
  const routes = new Map(
    Object.entries({
      family: () => gallery(j),
      all: () => gallery(),
      play: () => instrument(j),
      duet,
      studio,
      school,
      quiz: () => quiz(j),
      lesson: () => lesson(j),
      songs: () => '<article><h1>Lieder</h1>' + library() + '</article>',
      song: () => song(j),
      theory,
      orchestra,
      pass,
      settings,
      stories: adventures,
      story: () => story(j, Number(k)),
    }),
  )
  if (
    (!routes.has(p) && p) ||
    ({ family: 4, play: 12, quiz: 12, lesson: 10, song: 9, story: 3 }[p] &&
      (!Number.isInteger(j) ||
        j < 0 ||
        j >=
          { family: 4, play: 12, quiz: 12, lesson: 10, song: 9, story: 3 }[
            p
          ])) ||
    (p === 'story' && !['0', '1', '2'].includes(k))
  ) {
    location.hash = ''
    return
  }
  document.body.className = p ? 'inside ' + p : 'home'
  header()
  $('main').innerHTML = p ? routes.get(p)() : home()
  if (p === 'play' || p === 'duet')
    attach((n, i) => {
      if ($('#played')) $('#played').innerHTML = i === 2 ? '♫' : staff([n])
    })
  if (user.voice && p === 'family')
    after(
      () => say(families[j] + '. ' + groups[j].map((i) => names[i]).join('. ')),
      200,
    )
  window.scrollTo(0, y)
  if (left && $('.scroll')) $('.scroll').scrollLeft = left
}
audio.level(user.volume)
window.speechSynthesis?.getVoices()
window.onhashchange = render
window.addEventListener('refresh', render)
document.addEventListener('pointerdown', audio.enable, { passive: true })
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    audio.silence()
    window.speechSynthesis?.cancel()
    if (['studio', 'orchestra', 'play', 'duet'].includes(route()[0])) render()
  }
})
system.onchange = header
window.addEventListener('sounderror', () =>
  toast('Diese Klangdatei ist noch nicht verfügbar.'),
)
if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('./sw.js')
    .catch(() => toast('Offlinepaket nicht verfügbar.'))
render()
