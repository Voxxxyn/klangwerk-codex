export const ids = [
  'piano',
  'synth',
  'drums',
  'xylo',
  'guitar',
  'violin',
  'harp',
  'bass',
  'uke',
  'trumpet',
  'flute',
  'sax',
]
export const names = [
  'Klavier',
  'Synthesizer',
  'Schlagzeug',
  'Xylophon',
  'Gitarre',
  'Geige',
  'Harfe',
  'E-Bass',
  'Ukulele',
  'Trompete',
  'Flöte',
  'Saxophon',
]
export const families = [
  'Tastenwelt',
  'Rhythmuswelt',
  'Saitenwelt',
  'Bläserwelt',
  'Musikschule',
  'Musikstudio',
]
export const groups = [
  [0, 1],
  [2, 3],
  [4, 5, 6, 7, 8],
  [9, 10, 11],
]
export const scale = [0, 2, 4, 5, 7, 9, 11, 12]
export const drums = [36, 38, 42, 45, 48, 50, 49, 51, 46]
export const pads = [
  'Kick',
  'Snare',
  'Hi-Hat',
  'Standtom',
  'Tom 1',
  'Tom 2',
  'Crash',
  'Ride',
  'Offene Hi-Hat',
]
export const note = (n) =>
  ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'B', 'H'][n % 12]
export const pitch = (n) => note(n) + (Math.floor(n / 12) - 1)
export const levels = ['Entdecker', 'Musiker', 'Komponist']
export const facts = [
  [
    'Ein Hammer schlägt gegen Saiten, wenn du eine Taste drückst.',
    'Um 1700 baute Bartolomeo Cristofori in Italien frühe Klaviere. Filzhämmer versetzen heute Stahlsaiten in Schwingung. Ein Resonanzboden aus Holz verstärkt den Klang. In Klassik und Jazz nutzt man oft alle 88 Tasten.',
  ],
  [
    'Strom wird zu Musik. Mit Reglern veränderst du die Klangfarbe.',
    'Elektronische Instrumente gab es schon um 1900. In den 1960ern machten unter anderem Moog und Buchla modulare Synthesizer bekannt. Oszillatoren erzeugen Wellen, Filter formen sie. Auf Platinen oder im Computer entstehen so Pop- und Filmmusikklänge.',
  ],
  [
    'Ein Schlag lässt das Fell oder das Metall schwingen. Deine Füße spielen mit.',
    'In den USA wuchs um 1900 aus einzelnen Trommeln das Drumset. Pedale bedienen Bassdrum und Hi-Hat. Holz- oder Metallkessel tragen gespannte Felle. Unter der Snare rasseln Drähte. Jazz und Rock leben von diesen Klangfarben.',
  ],
  [
    'Ein kurzer Holzstab klingt höher als ein gleich gebauter langer.',
    'Stabspiele haben lange Traditionen in Afrika und Asien. Beim Orchesterxylophon schwingen gestimmte Holzstäbe über Resonanzrohren. Schlägel verändern den Anschlag. Es klingt eine Oktave höher als im Orchester notiert.',
  ],
  [
    'Zupfe eine Saite. Der hohle Holzkörper macht sie lauter.',
    'Die moderne klassische Gitarre nahm im Spanien des 19. Jahrhunderts Gestalt an. Die Bünde verkürzen die frei schwingende Länge der sechs Saiten. Klassische Gitarren nutzen heute meist Nylon, viele Folk-Gitarren Stahl.',
  ],
  [
    'Streiche mit dem Bogen über eine Saite oder zupfe sie.',
    'Italienische Geigenbauer entwickelten die heutige Form im 16. Jahrhundert. Mit Kolophonium bestrichene Bogenhaare regen vier Saiten an. Der Steg überträgt Schwingungen auf die Fichtendecke. Zupfen heißt im Orchester Pizzicato.',
  ],
  [
    'Jede Saite hat ihren eigenen Ton. Streiche über mehrere Saiten!',
    'Schon im alten Ägypten gab es Harfen. Saiten aus Darm, Kunststoff oder Metall ziehen am hölzernen Resonanzkörper. Sieben Pedale verändern bei der modernen Konzertharfe die Tonhöhen. Ein gleitender Lauf heißt Glissando.',
  ],
  [
    'Vier dicke Saiten liefern tiefe Töne für die Band.',
    'Ab den 1950ern verbreitete sich der elektrische Bass in den USA. Magnetische Tonabnehmer wandeln die Bewegung der Metallsaiten in elektrische Signale um. Der Verstärker treibt den Lautsprecher an. Bass und Schlagzeug halten in Funk und Rock zusammen.',
  ],
  [
    'Diese kleine Verwandte der Gitarre hat vier Saiten.',
    'Portugiesische Einwanderer brachten im späten 19. Jahrhundert kleine Saiteninstrumente nach Hawaii. Daraus entstand die Ukulele mit Holzkorpus. Bei der verbreiteten Stimmung G–C–E–A ist das erste G höher als das C. Sie begleitet viele Popsongs.',
  ],
  [
    'Deine Lippen summen am Mundstück. Die Ventile ändern den Ton.',
    'Schon in der Antike dienten Trompeten als Signalinstrumente. Im 19. Jahrhundert kamen Ventile hinzu. Sie verlängern den Luftweg durch das Messingrohr. Bei gleichem Griff erzeugt die Lippenspannung verschiedene Naturtöne. Das hörst du in Jazz und Klassik.',
  ],
  [
    'Blase über eine Kante. Die Luft in der Flöte beginnt zu schwingen.',
    'Flöten aus Knochen sind über 35000 Jahre alt. Theobald Böhm entwickelte im 19. Jahrhundert die moderne Querflöte weiter. Klappen öffnen Tonlöcher. Obwohl sie oft aus Metall besteht, gehört sie im Orchester zu den Holzbläsern.',
  ],
  [
    'Ein dünnes Blatt am Mundstück schwingt, wenn du hineinbläst.',
    'Adolphe Sax ließ das Saxophon 1846 in Frankreich patentieren. Der konische Körper ist meist aus Messing. Sein einzelnes Rohrblatt macht es zum Holzblasinstrument. Klappen bedienen die Tonlöcher. Im Jazz spielt es oft Soli.',
  ],
]
