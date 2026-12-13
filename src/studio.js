import { ids, names, drums, pads, pitch } from './data.js'
import {
  user,
  save,
  btn,
  bar,
  select,
  range,
  art,
  refresh,
  page,
  download,
  upload,
  projectCheck,
  dispose,
  every,
  $,
  all,
  toast,
  mark,
  modal,
} from './core.js'
import * as audio from './audio.js'
import { board, attach } from './play.js'
const track = (id, n, steps = []) => ({
  id,
  vol: 0.8,
  mute: false,
  solo: false,
  events: steps.map((t) => ({ t, d: 1, n, v: 0.85 })),
})
export const project = () => ({
  name: 'Sternentanz',
  bpm: 104,
  steps: 8,
  order: [0],
  tracks: [
    track('piano', 60, [0, 3, 6]),
    track('drums', 42, [0, 2, 4, 6]),
    track('drums', 38, [2, 6]),
    track('drums', 36, [0, 4]),
  ],
})
export function arrange(p) {
  const unit = 30 / p.bpm,
    solo = p.tracks.some((t) => t.solo)
  const events = []
  p.order.forEach((section, j) => {
    p.tracks.forEach((tr) => {
      if (tr.mute || (solo && !tr.solo)) return
      tr.events
        .filter((e) => Math.floor(e.t / p.steps) === section)
        .forEach((e) => {
          events.push({
            ...e,
            id: tr.id,
            t: (j * p.steps + (e.t % p.steps)) * unit,
            d: tr.id === 'drums' ? 2.3 : e.d * unit,
            v: e.v * tr.vol,
          })
        })
    })
  })
  return { events, seconds: p.steps * unit * p.order.length }
}
let owner,
  selected = 0,
  ti = 0,
  part = 0,
  history = [],
  repeat = true,
  quant = true,
  metro = false
const selection = new WeakMap()
const possible = (id) =>
  id === 'drums'
    ? drums
    : Array.from({ length: 37 }, (_, j) => (id === 'bass' ? 24 : 48) + j)
const initialNote = (id) => (id === 'drums' ? 36 : id === 'bass' ? 36 : 60)
export function studio() {
  if (owner !== user) {
    owner = user
    selected = ti = part = 0
    history = []
  }
  if (!user.projects.length) {
    user.projects.push(
      user.done.includes(102)
        ? { ...project(), name: 'Mein Stück', tracks: [track('piano')] }
        : project(),
    )
    mark('done', 102)
    save()
  }
  const list = user.projects
  if (!list[selected]) selected = 0
  const p = list[selected]
  if (!p.tracks[ti]) ti = 0
  const current = p.tracks[ti]
  const unit = 30 / p.bpm
  let running = false,
    start = 0,
    record = false,
    next = 0,
    seq = 0,
    looping = false
  const stop = () => {
    seq++
    running = false
    record = false
    looping = false
    audio.silence()
    save()
  }
  dispose(stop)
  const remember = () => {
    history.push([p, JSON.stringify(p)])
    if (history.length > 20) history.shift()
  }
  const edit = (fn) => {
    remember()
    fn()
    save()
    refresh()
  }
  const choose = (j) => {
    selected = j
    ti = part = 0
    history = []
    save()
    refresh()
  }
  const startPlay = async (rec) => {
    if (running) {
      stop()
      refresh()
      return
    }
    if (rec && !current) return
    const serial = ++seq
    const arrangement = rec ? { ...p, order: [part] } : p
    const plan = arrange(arrangement)
    if (metro)
      for (let k = 0; k < plan.seconds - 0.001; k += 2 * unit)
        plan.events.push({ id: 'drums', n: 42, t: k, d: 0.12, v: 0.6 })
    audio.enable()
    await audio.prepare(plan.events)
    if (serial !== seq) return
    if (rec) remember()
    start = audio.clock() + 0.09
    next = start
    running = true
    record = rec
    $('#transport').textContent = rec ? '● Aufnahme · Stopp' : '■ Stopp'
    let cycle = -1,
      events = [],
      index = 0
    const queue = () => {
      if (!running) return
      const now = audio.clock()
      if (!repeat && now >= start + plan.seconds) {
        stop()
        refresh()
        return
      }
      if (
        index === events.length &&
        next <= now + 0.12 &&
        (cycle < 0 || repeat)
      ) {
        cycle++
        events = arrange(arrangement).events
        if (metro)
          for (let k = 0; k < plan.seconds - 0.001; k += 2 * unit)
            events.push({ id: 'drums', n: 42, t: k, d: 0.12, v: 0.6 })
        events.sort((a, b) => a.t - b.t)
        index = 0
        next = start + (cycle + 1) * plan.seconds
      }
      const zero = start + cycle * plan.seconds
      while (index < events.length && events[index].t + zero <= now + 0.12) {
        const e = events[index++]
        if (e.t + zero >= now - 0.08) audio.hit(e.id, e.n, e.d, e.v, e.t + zero)
      }
      const pos =
        Math.floor(Math.max(0, audio.clock() - start) / unit) % p.steps
      all('.cell').forEach((el) =>
        el.classList.toggle('now', +el.dataset.pos === pos),
      )
      $('#cursor').textContent =
        (rec ? 'Aufnahme · ' : '') +
        ((
          rec
            ? part
            : p.order[
                Math.floor(
                  Math.max(0, audio.clock() - start) / unit / p.steps,
                ) % p.order.length
              ]
        )
          ? 'B'
          : 'A') +
        ' · ' +
        (pos + 1)
    }
    queue()
    if (!looping) {
      every(queue, 25)
      looping = true
    }
  }
  const pitches = p.tracks.map(
    (t) =>
      selection.get(t) ??
      t.events.find((e) => e.t >= part * p.steps && e.t < (part + 1) * p.steps)
        ?.n ??
      initialNote(t.id),
  )
  const grid = () =>
    p.tracks
      .map((t, i) => {
        const choices = possible(t.id)
        return (
          `<div class="row ${ti === i ? 'chosen' : ''}">` +
          btn(
            art(ids.indexOf(t.id)) + (i + 1),
            () => {
              ti = i
              refresh()
            },
            'track',
            'Spur ' + (i + 1),
          ) +
          select(
            t.id === 'drums' ? pads : choices.map(pitch),
            choices.indexOf(pitches[i]),
            (j) => {
              pitches[i] = choices[j]
              selection.set(t, pitches[i])
              audio.hit(t.id, pitches[i])
            },
            'Ton Spur ' + (i + 1),
          ) +
          Array.from({ length: p.steps }, (_, j) => {
            let at = j + part * p.steps
            const here = t.events.filter((e) => Math.floor(e.t) === at)
            return btn(
              here.length
                ? here
                    .map((e) => (t.id === 'drums' ? '●' : pitch(e.n)))
                    .join(' ')
                : '',
              (cell) => {
                const filled = t.events.some((e) => Math.floor(e.t) === at)
                if (!filled && t.events.length >= 512)
                  return toast('Diese Spur ist voll.')
                remember()
                if (filled)
                  t.events = t.events.filter((e) => Math.floor(e.t) !== at)
                else {
                  t.events.push({ t: at, n: pitches[i], d: 1.75, v: 0.85 })
                  mark('done', 101)
                  audio.hit(t.id, pitches[i])
                }
                cell.textContent = filled
                  ? ''
                  : t.id === 'drums'
                    ? '●'
                    : pitch(pitches[i])
                cell.classList.toggle('filled', !filled)
                save()
              },
              'cell ' + (here.length ? 'filled' : ''),
              'Spur ' + (i + 1) + ' Schritt ' + (j + 1),
            ).replace('<button', '<button data-pos="' + j + '"')
          }).join('') +
          '</div>'
        )
      })
      .join('')
  const toggle = (label, value, fn) =>
    btn(
      label,
      () => {
        fn()
        refresh()
      },
      value ? 'on' : '',
    )
  const rename = () => {
    let name = prompt('Wie heißt dein Stück?', p.name)?.trim()
    if (name) edit(() => (p.name = name.slice(0, 60)))
  }
  const share = async () => {
    const plan = arrange(p)
    if (!plan.events.length) return toast('Setze zuerst Töne ins Raster.')
    toast('Musik wird gerendert …')
    const blob = await audio.wav(plan.events, plan.seconds + 3)
    download(blob, p.name + '.wav')
    if (navigator.share && navigator.canShare) {
      const files = [new File([blob], p.name + '.wav', { type: 'audio/wav' })]
      if (navigator.canShare({ files }))
        modal(
          'WAV ist fertig',
          btn('WAV teilen', () => navigator.share({ files }).catch(() => {})),
        )
    }
  }
  const lengths = [6, 8, 12, 16]
  queueMicrotask(() =>
    attach((n, i, v) => {
      if (!record || !current || current.events.length >= 512) return
      const timestamp = audio.clock(),
        pos = Math.max(0, (timestamp - start) / unit) % p.steps
      const event = {
        n,
        v,
        t: part * p.steps + (quant ? Math.round(pos) % p.steps : pos),
        d: 1.6,
      }
      current.events.push(event)
      mark('done', 101)
      save()
      const el =
        all('.row')[ti].querySelectorAll('.cell')[Math.floor(event.t) % p.steps]
      el.classList.add('filled')
      el.textContent = pitch(n)
      return () => {
        const length = (audio.clock() - timestamp) / unit
        event.d = Math.min(
          p.steps,
          quant
            ? Math.max(0.5, Math.round(length * 2) / 2)
            : Math.max(0.12, length),
        )
        save()
      }
    }),
  )
  return page(
    'Musikstudio',
    bar(
      select(
        list.map((x) => x.name),
        selected,
        choose,
        'Projekt',
      ),
      btn('Umbenennen', rename),
      btn('+ Neu', () => {
        list.push({
          ...project(),
          name: 'Mein Stück ' + (list.length + 1),
          tracks: [track('piano')],
        })
        choose(list.length - 1)
      }),
      btn('Duplizieren', () => {
        list.push({
          ...structuredClone(p),
          name: p.name.slice(0, 52) + ' Kopie',
        })
        choose(list.length - 1)
      }),
      btn('Löschen', () => {
        if (confirm('„' + p.name + '“ endgültig löschen?')) {
          list.splice(selected, 1)
          choose(0)
        }
      }),
    ) +
      bar(
        btn('▶ Abspielen', () => startPlay(false), 'primary').replace(
          '<button',
          '<button id="transport"',
        ),
        current ? btn('● Aufnahme', () => startPlay(true), 'record') : '',
        '<strong id="cursor"></strong>',
        toggle('Loop', repeat, () => (repeat = !repeat)),
        toggle('Raster', quant, () => (quant = !quant)),
        toggle('Klick', metro, () => (metro = !metro)),
        btn('↶ Zurück', () => {
          let last = history.pop()
          if (last?.[0] === p) {
            list[selected] = JSON.parse(last[1])
            history.forEach((h) => (h[0] = list[selected]))
            save()
            refresh()
          } else toast('Noch keine Änderung.')
        }),
      ) +
      bar(
        range('BPM', p.bpm, 40, 200, (v) => {
          p.bpm = v
          save()
        }).replace(
          'type="range"',
          'onchange="window.dispatchEvent(new Event(\'refresh\'))" type="range"',
        ),
        select(
          ['3/4 · 6', '4/4 · 8', '3/4 · 12', '4/4 · 16'],
          lengths.indexOf(p.steps),
          (j) =>
            edit(() => {
              const old = p.steps
              p.steps = lengths[j]
              for (const t of p.tracks)
                t.events = t.events
                  .filter((e) => e.t % old < p.steps)
                  .map((e) => ({
                    ...e,
                    t: (e.t % old) + Math.floor(e.t / old) * p.steps,
                  }))
            }),
          'Länge',
        ),
        'Bearbeiten ' +
          select(
            ['Teil A', 'Teil B'],
            part,
            (j) => {
              part = j
              refresh()
            },
            'Bearbeiten',
          ),
        'Abfolge ' +
          select(
            ['A', 'B', 'AB', 'AAB', 'ABAB', 'ABBA'],
            ['0', '1', '01', '001', '0101', '0110'].indexOf(p.order.join('')),
            (j) =>
              edit(
                () =>
                  (p.order = [...'0 1 01 001 0101 0110'.split(' ')[j]].map(
                    Number,
                  )),
              ),
            'Reihenfolge',
          ),
      ) +
      '<p>Ton wählen und Felder antippen. Die Spur links öffnet das Instrument. Änderungen werden automatisch gespeichert.</p><div class="scroll"><div class="grid" style="--steps:' +
      p.steps +
      '">' +
      grid() +
      '</div></div>' +
      bar(
        btn('+ Spur', () => {
          if (p.tracks.length >= 16) return toast('Maximal 16 Spuren.')
          edit(() => (ti = p.tracks.push(track('piano')) - 1))
        }),
        current
          ? 'Spur ' +
              (ti + 1) +
              select(
                names,
                ids.indexOf(current.id),
                (j) =>
                  edit(() => {
                    if ([current.id, ids[j]].includes('drums'))
                      current.events.forEach((e) => (e.n = initialNote(ids[j])))
                    current.id = ids[j]
                    selection.delete(current)
                  }),
                'Instrument',
              ) +
              range('Pegel', Math.round(current.vol * 100), 0, 100, (v) => {
                current.vol = v / 100
                save()
              }) +
              toggle('Stumm', current.mute, () =>
                edit(() => (current.mute = !current.mute)),
              ) +
              toggle('Solo', current.solo, () =>
                edit(() => (current.solo = !current.solo)),
              ) +
              btn('Spur entfernen', () => {
                if (confirm('Spur entfernen?'))
                  edit(() => p.tracks.splice(ti, 1))
              })
          : '',
      ) +
      (current ? board(ids.indexOf(current.id), true) : '') +
      bar(
        btn('WAV speichern', share),
        btn('Projektdatei', () =>
          download(
            new Blob([JSON.stringify({ version: 1, project: p })], {
              type: 'application/json',
            }),
            p.name + '.json',
          ),
        ),
        btn('Import', () =>
          upload((x) => {
            if (x.version !== 1) throw Error()
            list.push(projectCheck(x.project))
            choose(list.length - 1)
          }),
        ),
      ),
  )
}
