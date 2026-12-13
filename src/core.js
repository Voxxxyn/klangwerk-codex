import { ids, levels } from './data.js'
import * as audio from './audio.js'
export const $ = (s) => document.querySelector(s)
export const all = (s) => [...document.querySelectorAll(s)]
export const esc = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const avatar = ['🐱', '🐰', '🦊', '🐼', '🐸', '🦉']
export const create = (name, a = 0, l = 0) => ({
  name,
  a,
  l,
  theme: 'system',
  volume: 0.7,
  names: true,
  colors: true,
  voice: false,
  done: [],
  songs: [],
  seen: [],
  fav: [],
  projects: [],
})
export const key = 'klangwerk-1'
const initial = () => ({
  version: 1,
  current: 0,
  users: [create('Mila'), create('Leni', 1, 2)],
})
export let db = initial(),
  user
let locked = false
try {
  let raw = localStorage.getItem(key)
  if (raw) db = migrate(JSON.parse(raw))
} catch {
  locked = true
}
user = db.users[db.current]
export function save() {
  try {
    if (locked) throw Error()
    localStorage.setItem(key, JSON.stringify(db))
  } catch {
    toast('Speicher nicht verfügbar. Bitte eine Sicherung exportieren.')
  }
}
function check(v) {
  if (!v) throw Error('Ungültige Datei')
}
function number(n, a, b) {
  check(Number.isFinite(n) && n >= a && n <= b)
}
export function projectCheck(p) {
  check(typeof p.name === 'string' && p.name.length <= 60)
  number(p.bpm, 40, 200)
  check([6, 8, 12, 16].includes(p.steps))
  check(Array.isArray(p.tracks) && p.tracks.length <= 16)
  for (const t of p.tracks) {
    check(
      ids.includes(t.id) &&
        typeof t.mute === 'boolean' &&
        typeof t.solo === 'boolean',
    )
    number(t.vol, 0, 1)
    check(Array.isArray(t.events) && t.events.length <= 512)
    for (const e of t.events) {
      number(e.n, 12, 112)
      check(Number.isInteger(e.n))
      number(e.t, 0, 32)
      check(e.t < 2 * p.steps)
      number(e.d, 0.01, 32)
      number(e.v, 0, 1)
    }
  }
  check(
    Array.isArray(p.order) &&
      p.order.length > 0 &&
      p.order.length <= 4 &&
      p.order.every((x) => x === 0 || x === 1),
  )
  return p
}
export function migrate(v) {
  if (v?.version === 0 && Array.isArray(v.users)) {
    return validate({
      version: 1,
      current: 0,
      users: v.users.map((p) => ({ ...create(p.name), ...p })),
    })
  }
  return validate(v)
}
function validate(v) {
  check(
    v.version === 1 &&
      Array.isArray(v.users) &&
      v.users.length <= 20 &&
      Number.isInteger(v.current) &&
      v.users[v.current],
  )
  for (const p of v.users) {
    check(
      typeof p.name === 'string' &&
        p.name.length <= 20 &&
        Number.isInteger(p.a) &&
        avatar[p.a] &&
        Number.isInteger(p.l) &&
        levels[p.l],
    )
    number(p.volume, 0, 1)
    check(['system', 'day', 'night'].includes(p.theme))
    for (const k of ['songs', 'seen', 'fav', 'done'])
      check(
        Array.isArray(p[k]) &&
          p[k].every((x) => Number.isInteger(x) && x >= 0 && x < 200),
      )
    check(['voice', 'colors', 'names'].every((k) => typeof p[k] === 'boolean'))
    check(p.seen.every((x) => ids[x]) && p.fav.every((x) => ids[x]))
    check(Array.isArray(p.projects))
    p.projects.forEach(projectCheck)
  }
  return v
}
export function restore(v) {
  v = migrate(v)
  localStorage.setItem(key, JSON.stringify(v))
  location.reload()
}
export function switchUser(i) {
  db.current = i
  user = db.users[i]
  audio.level(user.volume)
  save()
  location.hash = ''
  refresh()
}
export function download(blob, name) {
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
export function upload(fn) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async () => {
    try {
      const file = input.files[0]
      check(file.size < 6e6)
      fn(JSON.parse(await file.text()))
    } catch {
      toast('Diese Datei passt nicht zu Klangwerk.')
    }
  }
  input.click()
}
let hide
export function toast(text) {
  $('#toast').textContent = text
  clearTimeout(hide)
  hide = setTimeout(() => ($('#toast').textContent = ''), 3200)
}
export function say(text) {
  if (!window.speechSynthesis) {
    toast('Vorlesen ist auf diesem Gerät nicht verfügbar.')
    return
  }
  speechSynthesis.cancel()
  if (!audio.volume) {
    toast('Bitte schalte den Ton ein.')
    return
  }
  const s = new SpeechSynthesisUtterance(text)
  s.volume = audio.volume
  s.lang = 'de-DE'
  s.rate = 0.9
  s.voice =
    speechSynthesis
      .getVoices()
      .find((v) => v.localService && v.lang.startsWith('de')) || null
  s.onerror = (e) => {
    if (!['interrupted', 'canceled'].includes(e.error))
      toast('Keine deutsche Stimme verfügbar. Bitte den Text mitlesen.')
  }
  if (!s.voice) {
    toast(
      'Bitte eine lokale deutsche Stimme in den Geräteeinstellungen aktivieren.',
    )
    return
  }
  speechSynthesis.speak(s)
}
export function mark(k, i) {
  if (!user[k].includes(i)) {
    user[k].push(i)
    save()
    return true
  }
}
export function toggle(k, i) {
  if (!mark(k, i)) {
    user[k] = user[k].filter((x) => x !== i)
    save()
  }
}
let actions = [],
  disposers = []
export function bind(fn) {
  actions.push(fn)
  return actions.length - 1
}
export function dispose(fn) {
  disposers.push(fn)
}
export function reset() {
  disposers.splice(0).forEach((f) => f())
  actions = []
  audio.silence()
  window.speechSynthesis?.cancel()
  $('dialog').close()
}
export const refresh = () => window.dispatchEvent(new Event('refresh'))
export const art = (i) =>
  `<i class="art i${i}" style="background-position:${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%"></i>`
export const btn = (text, fn, cls = '', label = '') =>
  `<button class="${cls}" data-f="${bind(fn)}" ${label ? 'aria-label="' + esc(label) + '"' : ''}>${text}</button>`
export const link = (path, text, cls = 'btn') =>
  `<a class="${cls}" href="#${path}">${text}</a>`
export const select = (options, index, fn, label = 'Auswahl') =>
  `<select aria-label="${label}" data-change="${bind((el) => fn(+el.value))}">${options.map((x, i) => `<option value="${i}" ${index === i ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`
export const range = (label, v, min, max, fn, step = 1) =>
  `<label>${label} <input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-input="${bind(
    (el) => {
      el.nextElementSibling.textContent = el.value
      fn(+el.value)
    },
  )}"><output>${v}</output></label>`
export const bar = (...x) => '<div class="bar">' + x.join('') + '</div>'
export const page = (name, body) => `<article><h1>${name}</h1>${body}</article>`
export function modal(title, body) {
  let el = $('dialog')
  el.innerHTML =
    btn('×', () => el.close(), 'round close', 'Schließen') +
    '<h2>' +
    title +
    '</h2>' +
    body
  el.showModal()
}
for (const type of ['click', 'change', 'input'])
  document.addEventListener(type, async (e) => {
    if (!(e.target instanceof Element)) return
    const key = type === 'click' ? 'f' : type,
      el = e.target.closest('[data-' + key + ']')
    if (el instanceof HTMLElement)
      try {
        await actions[el.dataset[key]]?.(el)
      } catch (error) {
        console.error(error)
        toast(
          'Das hat nicht geklappt. Prüfe den Speicher und die Klangdateien.',
        )
      }
  })
export function every(fn, ms) {
  const id = setInterval(fn, ms)
  dispose(() => clearInterval(id))
  return id
}
export function after(fn, ms) {
  const id = setTimeout(fn, ms)
  dispose(() => clearTimeout(id))
}
