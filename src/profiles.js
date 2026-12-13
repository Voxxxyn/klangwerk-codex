import {
  avatar,
  user,
  db,
  create,
  esc,
  btn,
  bar,
  select,
  range,
  art,
  link,
  modal,
  refresh,
  switchUser,
  page,
  save,
  download,
  restore,
  upload,
  $,
  toast,
} from './core.js'
import { names } from './data.js'
import { songs, level } from './school.js'
import * as audio from './audio.js'
export function profiles() {
  modal(
    'Wer spielt?',
    bar(
      ...db.users.map((u, i) =>
        btn(
          '<span class="avatar">' + avatar[u.a] + '</span>' + esc(u.name),
          () => switchUser(i),
          user === u ? 'on' : '',
        ),
      ),
    ) +
      bar(
        btn('+ Profil', () => {
          if (db.users.length >= 20)
            return toast('Alle Profilplätze sind belegt.')
          let name = prompt('Wie möchtest du heißen?')?.trim()
          if (name) {
            db.users.push(create(name.slice(0, 20), db.users.length % 6))
            switchUser(db.users.length - 1)
          }
        }),
        btn('Elternbereich', () => {
          $('dialog').close()
          location.hash = 'settings'
        }),
      ),
  )
}
export const library = (mine = false) =>
  '<div class="tiles">' +
  songs
    .map(([name], i) =>
      mine && !user.songs.includes(i)
        ? ''
        : link('song/' + i, (user.songs.includes(i) ? '★ ' : '♪ ') + name),
    )
    .join('') +
  '</div>'
export function pass() {
  return page(
    avatar[user.a] + ' ' + esc(user.name),
    bar(
      level(),
      btn('Profil wechseln', profiles),
      link('settings', 'Elternbereich'),
    ) +
      '<h2>Instrumentenpass · ' +
      user.seen.length +
      ' / 12</h2><div class="tiles">' +
      names
        .map((n, i) =>
          link(
            'play/' + i,
            art(i) + n + (user.seen.includes(i) ? ' ★' : ''),
            user.seen.includes(i) ? 'btn on' : 'btn',
          ),
        )
        .join('') +
      '</div>' +
      '<h2>Abzeichen</h2>' +
      bar(
        ...[
          [user.seen.length, 'Klangforscher'],
          [user.songs.length, 'Erste Melodie'],
          [user.done.includes(11), 'Taktgefühl'],
          [user.done.includes(101), 'Komposition'],
        ].map(([yes, x]) => '<span>' + (yes ? '★' : '☆') + ' ' + x + '</span>'),
      ) +
      '<h2>Mein Liederbuch</h2>' +
      library(true) +
      link('songs', 'Lieder lernen'),
  )
}
export function settings() {
  const pref = (name, k) =>
    btn(
      name,
      () => {
        user[k] = !user[k]
        save()
        refresh()
      },
      user[k] ? 'on' : '',
    )
  queueMicrotask(() => offline(false))
  return page(
    'Elternbereich',
    bar(
      btn(avatar[user.a] + ' ' + esc(user.name), profiles),
      btn('Name ändern', () => {
        let x = prompt('Name', user.name)?.trim()
        if (x) {
          user.name = x.slice(0, 20)
          save()
          refresh()
        }
      }),
      select(
        avatar,
        user.a,
        (i) => {
          user.a = i
          save()
          refresh()
        },
        'Avatar',
      ),
      level(),
    ) +
      '<p>' +
      user.seen.length +
      ' Instrumente · ' +
      user.done.filter((n) => n < 12).length +
      ' Lernspiele · ' +
      user.songs.length +
      ' Lieder · ' +
      user.projects.length +
      ' Projekte</p>' +
      bar(
        range('Lautstärke', Math.round(user.volume * 100), 0, 100, (v) => {
          user.volume = v / 100
          audio.level(user.volume)
          save()
        }),
        select(
          ['Wie das System', 'Tag', 'Nacht'],
          ['system', 'day', 'night'].indexOf(user.theme),
          (i) => {
            user.theme = ['system', 'day', 'night'][i]
            save()
            refresh()
          },
          'Licht',
        ),
      ) +
      bar(
        pref('Notennamen', 'names'),
        pref('Farben', 'colors'),
        pref('Aufgaben vorlesen', 'voice'),
      ) +
      '<p>Zum Vorlesen wird eine lokal verfügbare deutsche Systemstimme benötigt. Alle Erklärungen stehen auch als Text bereit.</p>' +
      '<h2>Lokale Daten · ' +
      (new Blob([JSON.stringify(db)]).size / 1024).toFixed(1) +
      ' KB</h2>' +
      bar(
        btn('Alle Profile sichern', () =>
          download(
            new Blob([JSON.stringify(db)], { type: 'application/json' }),
            'Klangwerk.json',
          ),
        ),
        btn('Sicherung laden', () =>
          upload((x) => {
            if (
              confirm(
                'Alle aktuellen Profile und Stücke durch die Sicherung ersetzen?',
              )
            )
              restore(x)
          }),
        ),
        btn('Profil zurücksetzen', () => {
          if (
            confirm(
              'Fortschritt und Stücke von ' + user.name + ' endgültig löschen?',
            )
          ) {
            db.users[db.current] = create(user.name, user.a)
            switchUser(db.current)
          }
        }),
      ) +
      '<h2>Offlinepaket</h2><p id="offline">Prüfung läuft …</p>' +
      bar(
        btn('Alles herunterladen', () => offline(true), 'primary'),
        btn('Status prüfen', () => offline(false)),
      ) +
      '<p>Klangwerk 0.9 · Tonkosmos · <a href="./ASSET_LICENSES.md">Lizenzen</a></p>',
  )
}
async function offline(downloadAll) {
  const status = $('#offline')
  try {
    if (!('serviceWorker' in navigator)) throw Error()
    const reg = await navigator.serviceWorker.getRegistration()
    if (!reg) throw Error()
    const ready = await navigator.serviceWorker.ready
    const channel = new MessageChannel()
    channel.port1.onmessage = ({ data }) => (status.textContent = data)
    ready.active.postMessage(downloadAll ? 'download' : 'status', [
      channel.port2,
    ])
  } catch {
    status.textContent =
      'Offlinepaket nicht verfügbar. Öffne die App über HTTPS oder localhost.'
  }
}
