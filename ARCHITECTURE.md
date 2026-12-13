# Architektur der Testversion

Die Anwendung nutzt statische ES-Module und DOM-Ereignisse. Das spart eine Laufzeitbibliothek, hält den öffentlichen Unterpfad relativ und erlaubt einfache Kontrolle über Mehrfingergesten. TypeScript prüft JavaScript mit checkJs. Der Build kopiert Laufzeitdateien und erzeugt einen inhaltsabhängigen Worker. Er benötigt keine Laufzeitdienste.

## Module

| Pfad | Aufgabe |
|---|---|
| src/main.js, icons.js, style.css | Hash-Navigation, Kopfzeile, Sternenkarte, responsive Darstellung |
| src/core.js | UI-Helfer, Aktionen, Lebensdauer von Timern, Profile, Validierung und Sicherungen |
| src/profiles.js | Elternbereich, Profilwechsel, Instrumentenpass und Offlineanzeige |
| src/data.js | Instrumentreihenfolge, deutsche Notennamen und Wissensinhalte |
| src/play.js | Spielflächen, Pointer-Zuordnung, Syntheseparameter, Notensystem und Duett |
| src/audio.js, samples.js | Web Audio, Sampleauswahl, Dynamik, Wiedergabe und WAV |
| src/school.js | Lernpfade, Aufgaben, Lieder und Musiktheorie |
| src/studio.js | Raster, Aufnahme, Transport, Arrangement, Import und Export |
| src/adventure.js | Orchester und Geschichten |
| tools/build.mjs, tools/sw.txt | Cacheversion und Service Worker |

## Daten

Der Schlüssel klangwerk-1 enthält Version, aktuellen Index und Profilarray. Profile speichern Anzeigenamen, Avatar- und Lernstufenindex, Darstellung, Pegel, Listen von Erfolgen und Projekten. Projektspuren tragen Instrument, Lautstärke, Solo, Stumm und Ereignisse mit MIDI-Ton n, Start t und Länge d in Achteln und Intensität v. Ein Teil umfasst steps Achtel. B beginnt bei steps. order definiert die Abfolge. Alle Indexlisten sind stabil zu halten oder gemeinsam zu migrieren. Version 0 mit Basisprofilen wird ergänzt, Version 1 geprüft und eine unbekannte Version abgewiesen. Ungültige vorhandene Daten werden nicht automatisch überschrieben.

Kleine strukturierte Daten liegen in localStorage. Das begrenzt die Projektgröße und kann bei sehr vielen Ereignissen zu synchronen Schreibpausen führen. WAV-Audio bleibt außerhalb der Profildaten. Für umfangreiche Projekte ist eine Migration in transaktionales IndexedDB vor einer größeren Freigabe sinnvoll. Bei parallelen Tabs ist kein Konfliktabgleich implementiert.

## Audio und Gesten

Ein AudioContext wird bei Bedienung aktiviert. decodeAudioData dekodiert das angeforderte Paket einmal pro Sitzung. Ein Paket enthält zwei Dynamikstufen und mehrere Tonhöhen hintereinander. Der nächste Sampleton wird über die Abspielrate angepasst. Der Synthesizer erzeugt seine eigene Welle. Gemeinsame Pegelregelung und Kompressor begrenzen Summenspitzen. Maximal 64 gleichzeitig verwaltete Stimmen, kurze Freigaben, begrenzte Sampledauer, keine unbegrenzten Sustain-Schleifen. Der Speicherbedarf dekodierter Audiodaten ist deutlich höher als der Download. Eine adaptive Speicherfreigabe für ältere iPads steht aus.

Pointer-Capture unterscheidet Finger. Beim Wechsel einer Taste, Abbruch, Verlust der Capture oder Seitenwechsel werden laufende Griffe aufgelöst. Die Studio-Uhr läuft über AudioContext.currentTime. Ein 25-ms-Timer plant rund 120 ms voraus. Das Rendering des Exports benutzt dieselbe Ereignisübersetzung in einem OfflineAudioContext mit 44100 Hz und gibt 16-Bit-PCM aus.

## Offline und Updates

Cache Storage enthält HTML, Module, CSS, Bilder, Manifest, Schriften und Lizenzen. Klangpakete werden beim Spielen oder gesammelt im Elternbereich geladen. Die Prüfung zählt vorhandene Antworten und deren Größe. Der Browser kann Daten später verwerfen. Ein SHA-256-basierter Versionsschlüssel trennt Builds. Ein Update lädt vorher lokal vorhandene Klangpakete erneut, bevor die alte Version entfernt wird. Profile liegen unabhängig vom Cache. Der Worker wartet regulär auf das Schließen alter Clients. Änderungen an src, Medien oder Worker erfordern npm run build.
