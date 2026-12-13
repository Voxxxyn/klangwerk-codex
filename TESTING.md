# Qualitätssicherung

## Automatisiert

Die Befehle in README.md ausführen. Für die Oberflächentests zusätzlich Python Playwright mit Chromium und WebKit installieren und bei laufendem Server auf Port 3000 beide Durchläufe starten.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium webkit
python3 tools/test.py
python3 tools/test.py webkit
```

In dieser Linux-Umgebung liefen Chromium und Playwright-WebKit kopflos mit simulierten Berührungen in 1024 × 768 und 768 × 1024. Beide Durchläufe bestanden. Geprüft wurden zwölf Instrumente mit Wissensseiten, Griffbrett, Ventile, Akkordmarkierungen, Synthese-Effektdialog, Navigation, alle Hörspielstarts, alle Liedvorschauen, vollständige Tonfolge von Alle meine Entchen, Orchesterstart, Studioaufnahme, WAV-Daten, Projektimport, Profilwechsel und Wiederherstellung. Chromium prüfte zusätzlich drei gleichzeitige Touchpunkte mit Abbruch, vollständigen Download, Neuladen und Dekodieren aller Instrumente ohne Netz. Der Produktionsbuild wurde separat unter /dist/ offline neu geladen.

Fünf Node-Tests decken Paketgrößen und Zuordnung, deutsche Notennamen, Tonumfang der Lieder, Zeitplanung, Solo und Stumm, fehlerhafte Projektdaten und Schemawechsel ab. Typprüfung und ESLint bestanden. Die GitHub-Pipeline wurde lokal vorbereitet und noch nicht auf GitHub ausgeführt.

## Messwerte

Ein lokaler Chromium-Durchlauf unter Linux mit bereits laufendem Server ergab 354 ms bis zum Ladeereignis, 0,5 ms beim 95. Perzentil von 32 direkten Aufrufen der Klangerzeugung nach Vorladen und 10 ms vom Browser gemeldete Basislatenz. Das Offlinepaket hatte rund 19,6 MiB. Das sind Einzelmessungen in der Entwicklungsumgebung. Die Zeit vom Finger bis zum hörbaren Ton ist damit nicht gemessen. Ziele für das iPad sind unter 30 ms bei internen Lautsprechern, flüssige 60 Bilder pro Sekunde beim Spielen und keine Audioaussetzer im zehnminütigen Duett.

## Praxistest am iPad

- [ ] In Safari öffnen, zum Home-Bildschirm hinzufügen und dort beide Beispielprofile anpassen.
- [ ] Das jüngere Kind ohne Lesehilfe ein Instrument suchen lassen. Luna antippen und Vorlesen mit heruntergeladener deutscher Stimme probieren.
- [ ] In beiden Ausrichtungen und bei beiden Lichtmodi Tasten, Ventile, Saiten und Schlagflächen erreichen. Drei Tasten halten, Finger herausziehen, App wechseln und zurückkehren.
- [ ] Im Duett gleichzeitig spielen. Über Lautsprecher auf hängende Töne, Knacken, Lautstärkeunterschiede und Verzögerung achten.
- [ ] Mit dem älteren Kind ein Lied, Notenlesen, zwei Aufnahme-Spuren, Teil B, Stummschalten und WAV in der Dateien-App prüfen.
- [ ] Eine Sicherung erstellen, in einem Testprofil den Import ausprobieren und einen fehlerhaften Import ablehnen lassen.
- [ ] Alle Dateien laden. Im Flugmodus die App vollständig schließen und starten. Jedes Instrument, jede Geschichte und Vorlesen gesondert prüfen.
- [ ] Nach einem Update Fortschritt, Projekte und Cache kontrollieren. Auch den Fall knappen Speichers prüfen.

Offen bleiben insbesondere reale Safari- und iPadOS-Tests, Hörabnahme, pädagogische Erprobung, tatsächliche Hardwarelatenz, Langzeitbetrieb, Speicherverdrängung, tatsächlicher Workerwechsel und öffentliches Deployment.
