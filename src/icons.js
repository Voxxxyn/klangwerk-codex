const paths = {
  moon: 'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  sound: 'M11 3 5.5 8H2v8h3.5l5.5 5zM15 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M11 3 5.5 8H2v8h3.5l5.5 5zM16 9l6 6m0-6-6 6',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  phones:
    'M3 14v-2a9 9 0 0 1 18 0v2M3 14q0-2 2-2h2v9H5q-2 0-2-2zM21 14q0-2-2-2h-2v9h2q2 0 2-2z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  keys: 'M2 5h20v14H2zM7 5v8m5-8v8m5-8v8M6 5v7h2V5m3 0v7h2V5m3 0v7h2V5M7 13v6m5-6v6m5-6v6',
  kit: 'M2 10c0-5 20-5 20 0s-20 5-20 0v7c0 5 20 5 20 0v-7M6 13l4 7 4-6 4 5M3 2l8 8m10-8-6 8',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  studio:
    'M4 3v10m0 4v4M12 3v4m0 4v10M20 3v10m0 4v4M2 13h4v4H2zM10 7h4v4h-4zM18 13h4v4h-4z',
  close: 'M5 5l14 14M19 5 5 19',
  play: 'M6 3l14 9-14 9Z',
  stop: 'M5 5h14v14H5Z',
}
export const icon = (k) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
Object.assign(paths, {
  home: 'M3 11 12 3l9 8v10h-6v-7H9v7H3z',
  music:
    'M9 17V5l12-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l12-2',
  people:
    'M2 20v-2a6 6 0 0 1 12 0v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7m1 2q5 1 5 7',
  star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  settings:
    'M9 3h6l1 3 3 1 2 4-2 2 1 4-4 3-3-1-3 2-5-2v-3L2 13l1-5 4-1zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  rocket:
    'M7 15c2-7 8-13 15-13 0 8-6 13-13 15zM9 10H5l-3 5h5m7 0v4l-5 3v-5m-4 1-3 4M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
})
